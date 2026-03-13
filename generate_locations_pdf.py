"""Generate a branded Carebridge Office Locations PDF."""

import json
from fpdf import FPDF

# Load locations data
with open("carebridge_office_locations.json") as f:
    data = json.load(f)

locations = data["locations"]


class CarebridgePDF(FPDF):
    # Brand colors
    NAVY = (27, 42, 74)
    BLUE = (46, 122, 184)
    SKY = (135, 195, 235)
    ICE = (230, 243, 252)
    WHITE = (255, 255, 255)
    GRAY = (100, 110, 120)
    LIGHT_GRAY = (245, 247, 250)

    def header(self):
        # Navy header bar
        self.set_fill_color(*self.NAVY)
        self.rect(0, 0, 210, 18, "F")
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(*self.WHITE)
        self.set_xy(10, 4)
        self.cell(0, 10, "CAREBRIDGE HEALTH SYSTEMS", align="L")
        self.set_font("Helvetica", "", 8)
        self.set_xy(10, 10)
        self.set_text_color(*self.SKY)
        self.cell(0, 6, "Office Locations Directory", align="L")
        # Right side
        self.set_font("Helvetica", "", 7)
        self.set_text_color(*self.SKY)
        self.set_xy(-70, 6)
        self.cell(60, 6, "www.carebridgehealth.com", align="R")
        self.ln(16)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "", 7)
        self.set_text_color(*self.GRAY)
        self.cell(0, 10, f"Carebridge Health Systems  |  150+ Hospitals  |  1,800 Clinics  |  22 States  |  Page {self.page_no()}/{{nb}}", align="C")


pdf = CarebridgePDF()
pdf.alias_nb_pages()
pdf.set_auto_page_break(auto=True, margin=20)
pdf.add_page()

# Title section
pdf.set_font("Helvetica", "B", 22)
pdf.set_text_color(*CarebridgePDF.NAVY)
pdf.cell(0, 14, "Office Locations", ln=True)

pdf.set_font("Helvetica", "", 10)
pdf.set_text_color(*CarebridgePDF.GRAY)
pdf.cell(0, 6, f"{data['total_locations']} locations across {data['coverage']}", ln=True)

# Accent line
pdf.set_draw_color(*CarebridgePDF.BLUE)
pdf.set_line_width(0.8)
pdf.line(10, pdf.get_y() + 3, 80, pdf.get_y() + 3)
pdf.ln(8)

# Summary stats row
pdf.set_fill_color(*CarebridgePDF.ICE)
pdf.set_draw_color(*CarebridgePDF.SKY)
y_start = pdf.get_y()
col_w = 47.5
for i, (val, label) in enumerate([
    ("24", "Office Locations"),
    ("22", "States Covered"),
    ("150+", "Hospitals"),
    ("1,800+", "Clinics"),
]):
    x = 10 + i * col_w
    pdf.set_xy(x, y_start)
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_text_color(*CarebridgePDF.BLUE)
    pdf.cell(col_w, 10, val, align="C")
    pdf.set_xy(x, y_start + 9)
    pdf.set_font("Helvetica", "", 7)
    pdf.set_text_color(*CarebridgePDF.GRAY)
    pdf.cell(col_w, 5, label, align="C")
pdf.ln(22)

# Group locations by type for nicer organization
type_order = [
    "Flagship Hospital & Administrative HQ",
    "Major Medical Center",
    "Regional Hospital",
    "Regional Medical Center",
    "Community Hospital",
    "Community Health Center",
]

type_groups = {}
for loc in locations:
    t = loc["type"]
    type_groups.setdefault(t, []).append(loc)

# Render each location
count = 0
for loc_type in type_order:
    group = type_groups.get(loc_type, [])
    if not group:
        continue

    # Section header
    if pdf.get_y() > 250:
        pdf.add_page()

    pdf.set_font("Helvetica", "B", 9)
    pdf.set_text_color(*CarebridgePDF.WHITE)
    pdf.set_fill_color(*CarebridgePDF.BLUE)
    pdf.cell(0, 7, f"  {loc_type.upper()}", ln=True, fill=True)
    pdf.ln(2)

    for loc in group:
        count += 1

        # Check if we need a new page
        if pdf.get_y() > 248:
            pdf.add_page()

        # Alternating background
        bg = CarebridgePDF.LIGHT_GRAY if count % 2 == 0 else CarebridgePDF.WHITE
        pdf.set_fill_color(*bg)
        y_top = pdf.get_y()

        # Location name
        pdf.set_font("Helvetica", "B", 9)
        pdf.set_text_color(*CarebridgePDF.NAVY)
        pdf.cell(0, 5.5, loc["name"], ln=True, fill=True)

        # Address
        pdf.set_font("Helvetica", "", 8)
        pdf.set_text_color(*CarebridgePDF.GRAY)
        pdf.cell(0, 4.5, loc["address"], ln=True, fill=True)

        # Phone + Hours on same line
        pdf.set_font("Helvetica", "", 7.5)
        pdf.set_text_color(*CarebridgePDF.BLUE)
        pdf.cell(50, 4.5, f"Phone: {loc['phone']}", fill=True)
        pdf.set_text_color(*CarebridgePDF.GRAY)
        pdf.cell(0, 4.5, f"Hours: {loc['hours']}", ln=True, fill=True)

        # Services
        services_str = "Services: " + ", ".join(loc.get("services", []))
        pdf.set_font("Helvetica", "", 6.5)
        pdf.set_text_color(130, 140, 150)
        pdf.cell(0, 4, services_str[:120], ln=True, fill=True)

        pdf.ln(1.5)

    pdf.ln(2)

# Bottom note
pdf.ln(4)
pdf.set_font("Helvetica", "I", 8)
pdf.set_text_color(*CarebridgePDF.GRAY)
pdf.multi_cell(0, 4.5, data["notes"])

# Insurance note
pdf.ln(3)
pdf.set_font("Helvetica", "", 7.5)
pdf.set_text_color(*CarebridgePDF.BLUE)
pdf.cell(0, 5, "For the nearest location, call 1-800-CARE-NOW or ask Emma, our AI assistant, for help.", align="C")

output_path = "/Users/adamcognigy/Desktop/Carebridge_Office_Locations.pdf"
pdf.output(output_path)
print(f"PDF generated: {output_path}")
