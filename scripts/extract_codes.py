import os
import json
import re
from html import unescape

def is_valid_entry(code, description):
    # Ignore SVG path data (usually contains M, L, Z and many commas/dots)
    if 'M' in description and 'L' in description and ('z' in description or 'Z' in description):
        return False
    # Ignore timestamps
    if re.match(r'\d{4}-\d{2}-\d{2}', description):
        return False
    # Ignore codes that are too long (CAT codes are max 5-6 chars)
    if len(code) > 6:
        return False
    # Ignore fragments of URLs or tags
    if '/>' in description or 'href=' in description:
        return False
    # Ignore very short descriptions
    if len(description) < 3:
        return False
    return True

def extract_from_html(file_path, pattern):
    if not os.path.exists(file_path):
        print(f"File not found: {file_path}")
        return []
        
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Extract the main content area to avoid nav/footer noise
    # Most CAT fault codes pages have an <article> or <div class="entry-content">
    main_content_match = re.search(r'<article.*?</article>', content, flags=re.DOTALL)
    if main_content_match:
        content = main_content_match.group(0)
    else:
        main_content_match = re.search(r'<div class="entry-content".*?</div>', content, flags=re.DOTALL)
        if main_content_match:
            content = main_content_match.group(0)

    # Clean content: remove scripts and styles
    content = re.sub(r'<script.*?</script>', '', content, flags=re.DOTALL)
    content = re.sub(r'<style.*?</style>', '', content, flags=re.DOTALL)
    
    matches = re.findall(pattern, content)
    results = []
    seen_entries = set()
    
    for match in matches:
        code = match[0].strip()
        description = unescape(match[1].strip())
        
        # Clean up description
        description = re.sub(r'<[^>]+>', '', description).strip()
        description = description.split('<')[0].strip()
        
        if is_valid_entry(code, description):
            entry_id = f"{code}:{description}"
            if entry_id not in seen_entries:
                results.append({"code": code, "description": description})
                seen_entries.add(entry_id)
                
    return results

def main():
    data_dir = r'd:\caterpillarfaultcodes_app\data_temp'
    output_dir = r'd:\caterpillarfaultcodes_app\src\data'
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    # Generic pattern to find "CODE - Description"
    generic_pattern = r'(?:<strong>)?([A-Z]?\d{1,5})(?:</strong>)?\s*(?:–|&#8211;|-)\s*([^<\n]+)'

    tasks = [
        ('cid_codes.html', generic_pattern, 'cid_codes.json'),
        ('eid_codes.html', generic_pattern, 'eid_codes.json'),
        ('spn_codes.html', generic_pattern, 'spn_codes.json'),
        ('service_codes.html', generic_pattern, 'service_codes.json'),
        ('mid_codes.html', generic_pattern, 'mid_codes.json'),
        ('fmi_j1939.html', generic_pattern, 'fmi_codes_j1939.json'),
        ('fmi_cdl.html', generic_pattern, 'fmi_codes_cdl.json'),
    ]

    for html_file, pattern, output_file in tasks:
        input_path = os.path.join(data_dir, html_file)
        print(f"Processing {html_file}...")
        data = extract_from_html(input_path, pattern)
        
        # Post-processing for specific files
        if 'eid' in html_file:
            for item in data:
                if not item['code'].startswith('E'):
                    item['code'] = 'E' + item['code']
        
        output_path = os.path.join(output_dir, output_file)
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"Saved {len(data)} entries to {output_file}")

    # Combine FMI codes
    fmi_combined = []
    for f in ['fmi_codes_j1939.json', 'fmi_codes_cdl.json']:
        p = os.path.join(output_dir, f)
        if os.path.exists(p):
            with open(p, 'r', encoding='utf-8') as file:
                fmi_combined.extend(json.load(file))
    
    # Deduplicate combined FMI
    unique_fmi = []
    seen_fmi = set()
    for item in fmi_combined:
        if item['code'] not in seen_fmi:
            unique_fmi.append(item)
            seen_fmi.add(item['code'])

    with open(os.path.join(output_dir, 'fmi_codes.json'), 'w', encoding='utf-8') as f:
        json.dump(unique_fmi, f, indent=2, ensure_ascii=False)
    print(f"Combined FMI codes saved (unique: {len(unique_fmi)})")

if __name__ == "__main__":
    main()
