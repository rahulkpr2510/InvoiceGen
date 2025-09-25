# InvoiceGen – Professional Invoice Generator

InvoiceGen is a web application that allows users to upload Excel files and generate professional invoices instantly. The app provides a clean SaaS-style interface, displays invoice details, and allows downloading the invoice as a PDF.

## Features

- Upload Excel file containing invoice data.
- Automatically generate a professional invoice.
- Display client information, invoice items, and total amounts.
- Download invoice as PDF.
- Clean, modern SaaS-style UI with responsive design.

---

## Tech Stack

- **Frontend:** React.js
- **Backend:** (Optional: you can integrate Node.js/Express or FastAPI if needed)
- **PDF Generation:** `jsPDF` or `html2pdf.js` (used in the current frontend demo)
- **Styling:** Inline CSS with professional SaaS layout (can be converted to Tailwind or CSS modules)
- **Excel Parsing:** `xlsx` npm library

---

## Folder Structure

```
InvoiceGen/
├─ public/
│  └─ index.html
├─ src/
│  ├─ components/
│  │  └─ InvoiceTable.jsx
│  ├─ App.jsx
│  ├─ index.js
│  └─ styles.css
├─ package.json
└─ README.md
```

---

## Setup Instructions

Follow these steps to get the project running locally:

### 1. Clone the Repository

```bash
git clone https://github.com/rahulkpr2510/InvoiceGen.git
cd InvoiceGen
```

### 2. Install Dependencies

```
npm install
```

This will install all required packages such as React, xlsx, and jsPDF.

### 3. Run the Application

```
npm start
```

This will start the React development server. Open http://localhost:3000 to view the app in your browser.

## Usage

    1.	Upload Excel File: Click the “Upload Excel File” button on the homepage and select your Excel file.
    2.	View Invoice: The app will automatically parse the Excel data and display a professional invoice.
    3.	Download PDF: Click “Download PDF” to export the invoice for sharing or printing.

## Excel File Format

Your Excel file should contain the following columns:

```
Column Name	Description
Client Name	Name of the client
Email	Client email
Address	Client address
Description	Description of the invoice item
Quantity	Number of items
Unit Price	Price per unit
```

The app calculates Total = Quantity × Unit Price automatically.

## Customization

    •	Styling: You can replace inline styles with Tailwind CSS or SCSS for better maintainability.
    •	Backend Integration: Currently frontend-only. You can integrate Node.js/Express or FastAPI to fetch invoices from a database or save them server-side.
    •	PDF Library: Currently using jsPDF/html2pdf.js. You can switch to any library like pdfmake for more complex invoice layouts.

## License

This project is licensed under the MIT License.

## Author

Rahul Kapoor – Full-Stack Developer
