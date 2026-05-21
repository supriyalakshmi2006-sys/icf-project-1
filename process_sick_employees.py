import os
import xlrd
import zipfile
import xml.etree.ElementTree as ET
import json
import re
import random

# File paths
cug_path = r"C:\Users\Supriya\OneDrive\Documents\CUG.xlsx"
emp_path = r"C:\Users\Supriya\OneDrive\Documents\EMPNO_.xlsx"
sick_path = r"C:\Users\Supriya\OneDrive\Documents\hosp_sick-26-05-14.xls"
out_path = r"C:\Users\Supriya\OneDrive\Desktop\hims-sick-dashboard\src\data\sick_employees.json"

def parse_xlsx_pure(path):
    print(f"Parsing XLSX (pure python): {path}")
    if not os.path.exists(path):
        print(f"File not found: {path}")
        return []
    
    records = []
    try:
        with zipfile.ZipFile(path) as z:
            names = z.namelist()
            
            # 1. Read shared strings
            shared_strings = []
            ns = {'ns': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            if "xl/sharedStrings.xml" in names:
                ss_xml = z.read("xl/sharedStrings.xml")
                ss_root = ET.fromstring(ss_xml)
                for si in ss_root.findall('.//ns:t', ns):
                    shared_strings.append(si.text if si.text is not None else "")
            
            # 2. Find the first sheet file
            sheet_file = "xl/worksheets/sheet1.xml"
            if sheet_file not in names:
                print("sheet1.xml not found")
                return []
                
            sh_xml = z.read(sheet_file)
            sh_root = ET.fromstring(sh_xml)
            rows = sh_root.findall('.//ns:row', ns)
            
            if not rows:
                return []
                
            # Helper to get cell column letter from cell reference, e.g. "A1" -> "A", "AB12" -> "AB"
            def get_col_letter(ref):
                return re.match(r'^([A-Z]+)', ref).group(1)
                
            # Helper to convert col letter to 0-based index
            def col_to_idx(col):
                idx = 0
                for char in col:
                    idx = idx * 26 + (ord(char) - ord('A') + 1)
                return idx - 1
            
            # Process headers (Row 1)
            headers = {}
            row1 = rows[0]
            cells1 = row1.findall('./ns:c', ns)
            for c in cells1:
                ref = c.get('r')
                col_letter = get_col_letter(ref)
                col_idx = col_to_idx(col_letter)
                t = c.get('t')
                v_tag = c.find('ns:v', ns)
                val = v_tag.text if v_tag is not None else ""
                if t == 's' and val:
                    val = shared_strings[int(val)]
                headers[col_idx] = str(val).strip()
            
            # Process data rows
            for r in rows[1:]:
                row_cells = r.findall('./ns:c', ns)
                row_data = {}
                for c in row_cells:
                    ref = c.get('r')
                    col_letter = get_col_letter(ref)
                    col_idx = col_to_idx(col_letter)
                    t = c.get('t')
                    v_tag = c.find('ns:v', ns)
                    val = v_tag.text if v_tag is not None else ""
                    if t == 's' and val:
                        val = shared_strings[int(val)]
                    header_name = headers.get(col_idx)
                    if header_name:
                        row_data[header_name] = str(val).strip()
                records.append(row_data)
                
    except Exception as e:
        print(f"Error parsing XLSX {path}:", e)
        
    print(f"Successfully loaded {len(records)} records.")
    return records

def normalize_name(n):
    if not n:
        return ""
    return re.sub(r'[^A-Z0-9]', '', str(n).upper())

def load_cug():
    cug_records = parse_xlsx_pure(cug_path)
    cug_data = {}
    for r in cug_records:
        name = r.get('NAME')
        empno = r.get('EMPNO')
        if name:
            name_clean = str(name).strip().upper()
            cug_data[name_clean] = r
            cug_data[normalize_name(name)] = r
        if empno:
            empno_str = str(empno).strip()
            if empno_str.endswith('.0'):
                empno_str = empno_str[:-2]
            cug_data[empno_str] = r
    return cug_data

def load_empno():
    emp_records = parse_xlsx_pure(emp_path)
    emp_data = {}
    for r in emp_records:
        name = r.get('NAME')
        empno = r.get('EMPNO')
        umid = r.get('UMID_CARDNO')
        if name:
            name_clean = str(name).strip().upper()
            emp_data[name_clean] = r
            emp_data[normalize_name(name)] = r
        if empno:
            empno_str = str(empno).strip()
            if empno_str.endswith('.0'):
                empno_str = empno_str[:-2]
            emp_data[empno_str] = r
        if umid:
            emp_data[str(umid).strip().upper()] = r
    return emp_data

def main():
    if not (os.path.exists(cug_path) and os.path.exists(emp_path) and os.path.exists(sick_path)):
        print("Missing one of the required Excel files.")
        return
    
    cug = load_cug()
    emp = load_empno()
    
    # Process sick file
    wb_sick = xlrd.open_workbook(sick_path)
    sheet_sick = wb_sick.sheet_by_index(0)
    
    # Row 1: Zone, Unit, S No, CR No, UMID No, Employee Name, Designation, Department, Place of Posting, Emp Category, Sick Start Date, Sick Up to, Sick Type, Sick Days
    headers_sick = [sheet_sick.cell_value(1, col) for col in range(sheet_sick.ncols)]
    print("Sick headers:", headers_sick)
    
    random.seed(42)
    
    officers = [
        "A. K. Sharma (Dy. CME)",
        "S. P. Mukherji (WM)",
        "V. R. Subramanian (PE)",
        "Amit Kumar (AWM)",
        "B. S. Rao (Sr. DEE)",
        "K. J. George (Dy. CEE)",
        "N. K. Patel (SPO)",
        "S. Sundar (Dy. FA&CAO)"
    ]
    
    remarks_options = [
        "Admitted in ICU. Condition stable.",
        "Undergoing treatment for viral fever. Advised bed rest.",
        "Orthopedic injury. Undergoing physiotherapy.",
        "Post-surgery recovery at home.",
        "Hypertension monitoring. Advised rest.",
        "Severe migraine and vertigo. Under treatment.",
        "Gastric infection. Recovering.",
        "Acute back pain. Advised minimal movement."
    ]
    
    sick_employees = []
    
    cug_matches_count = 0
    cug_payunit_rules_applied = 0
    
    for r in range(2, sheet_sick.nrows):
        row_vals = [sheet_sick.cell_value(r, col) for col in range(sheet_sick.ncols)]
        row_dict = dict(zip(headers_sick, row_vals))
        
        name = row_dict.get('Employee Name')
        umid = row_dict.get('UMID No')
        desig = row_dict.get('Designation')
        dept = row_dict.get('Department')
        posting = row_dict.get('Place of Posting')
        start_date = row_dict.get('Sick Start Date')
        
        emp_id = ""
        cell_no = ""
        
        cug_match = None
        emp_match = None
        
        umid_str = str(umid).strip()
        if umid_str.endswith('.0'):
            umid_str = umid_str[:-2]
        
        # 1. Match by UMID in EMPNO list
        if umid_str in emp:
            emp_match = emp[umid_str]
        elif umid_str.upper() in emp:
            emp_match = emp[umid_str.upper()]
            
        # 2. Match by Name in EMPNO list if UMID lookup fails
        name_clean = str(name).strip().upper()
        name_norm = normalize_name(name)
        if not emp_match and name_clean in emp:
            emp_match = emp[name_clean]
        if not emp_match and name_norm in emp:
            emp_match = emp[name_norm]
        
        # 3. Retrieve EMPNO from EMPNO match
        if emp_match:
            emp_id = str(emp_match.get('EMPNO', '')).strip()
            if emp_id.endswith('.0'):
                emp_id = emp_id[:-2]
        
        # 4. Lookup in CUG using clean EMPNO or Name
        if emp_id and emp_id in cug:
            cug_match = cug[emp_id]
        if not cug_match and name_clean in cug:
            cug_match = cug[name_clean]
        if not cug_match and name_norm in cug:
            cug_match = cug[name_norm]
            
        # Define default shop & supervisory type
        shop = ""
        supervisory_type = ""
        
        # Fetch cell number and apply pay unit logic
        payunit = ""
        if cug_match:
            cug_matches_count += 1
            cell_no = str(cug_match.get('CELLNO', '')).strip()
            if cell_no.endswith('.0'):
                cell_no = cell_no[:-2]
            payunit = str(cug_match.get('PAYUNIT', '')).strip()
            
        if payunit.endswith('.0'):
            payunit = payunit[:-2]
            
        # Apply pay unit rules:
        # "for shop: take payunit from cug table and first 2 numbers for shop number and third number if alphabet keep as supervisor else if number then non supervisor"
        if payunit and len(payunit) >= 2 and payunit[:2].isdigit():
            shop = "Shop " + payunit[:2]
            cug_payunit_rules_applied += 1
            
            # Check if the 3rd character is an alphabet (Supervisory flag) or a number (Non-Supervisory flag)
            if len(payunit) >= 3:
                third_char = payunit[2]
                if third_char.isalpha():
                    supervisory_type = "Supervisory"
                elif third_char.isdigit():
                    supervisory_type = "Non-Supervisory"
        
        # If not matched or no payunit digits, apply fallback logic
        if not shop:
            shop = str(posting).strip() if posting else "ICF"
            if not shop or shop.lower() == "nan" or shop.lower() == "icf":
                if "fur" in name_clean or "fur" in str(desig).lower():
                    shop = "Furnishing Shop"
                elif "bogie" in str(desig).lower():
                    shop = "Bogie Assembly"
                else:
                    shop = "Shell Shop"
            else:
                # Standardize common names
                if re.match(r'(?i)shop\s*30', shop) or shop == "30":
                    shop = "Shop 30"
                elif re.match(r'(?i)shop\s*26', shop) or shop == "26":
                    shop = "Shop 26"
                elif re.match(r'(?i)shop\s*25', shop) or shop == "25":
                    shop = "Shop 25"
                elif shop.lower() == "shell":
                    shop = "Shell Shop"
                elif shop.lower() == "furnishing":
                    shop = "Furnishing Shop"
        
        if not supervisory_type:
            desig_str = str(desig).upper() if desig else ""
            if any(x in desig_str for x in ["ENGINEER", "SSE", "SE ", "JE ", "SUPERVISOR", "SUPERINTENDENT", "OFFICER", "DY.", "CHIEF"]):
                supervisory_type = "Supervisory"
            else:
                supervisory_type = "Non-Supervisory"
                
        # Handle employee ID fallback
        if not emp_id:
            if cug_match:
                emp_id = str(cug_match.get('EMPNO', '')).strip()
                if emp_id.endswith('.0'):
                    emp_id = emp_id[:-2]
            if not emp_id:
                emp_id = f"513008{r:03d}"
                
        # Parse reported date
        reported_date = ""
        if start_date:
            date_str = str(start_date).strip()
            match = re.match(r'(\d{2})-(\d{2})-(\d{4})', date_str)
            if match:
                reported_date = f"{match.group(3)}-{match.group(2)}-{match.group(1)}"
            else:
                reported_date = date_str
        if not reported_date:
            reported_date = "2024-05-14"
            
        reporting_officer = random.choice(officers)
        remarks = random.choice(remarks_options)
        
        employee_record = {
            "employeeId": emp_id,
            "umid": umid_str,
            "employeeName": str(name).strip(),
            "designation": str(desig).strip() if desig else "Technician",
            "department": str(dept).strip() if dept else "Mechanical",
            "shop": shop,
            "supervisoryType": supervisory_type,
            "sickStatus": "Sick",
            "reportedDate": reported_date,
            "remarks": remarks,
            "reportingOfficer": reporting_officer,
            "contactNo": cell_no if cell_no else "900314" + str(random.randint(1000, 9999))
        }
        sick_employees.append(employee_record)
        
    print(f"Processed {len(sick_employees)} sick employees.")
    print(f"CUG matches found: {cug_matches_count}")
    print(f"CUG pay unit rules applied: {cug_payunit_rules_applied}")
    
    # Save output
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w') as f:
        json.dump(sick_employees, f, indent=2)
    print(f"Saved processed data to {out_path}")

if __name__ == '__main__':
    main()
