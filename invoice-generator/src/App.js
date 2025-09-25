import React, { useState } from "react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";

function App() {
  const [invoiceData, setInvoiceData] = useState(null);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      const items = json.map((row) => {
        const quantity = row.Quantity || 1;
        const unitPrice = row["Unit Price"] || 0;
        return {
          name: row.Name || "Client Name",
          email: row.Email || "client@example.com",
          address: row.Address || "Client Address",
          description: row.Description || "Item",
          quantity,
          unitPrice,
          total: row.Total || quantity * unitPrice,
        };
      });

      const first = items[0];
      setInvoiceData({
        invoiceNumber: Math.floor(1000 + Math.random() * 9000),
        date: new Date().toLocaleDateString(),
        dueDate: new Date(
          new Date().setDate(new Date().getDate() + 7)
        ).toLocaleDateString(),
        client: {
          name: first.name,
          email: first.email,
          address: first.address,
        },
        items,
      });
    };
    reader.readAsArrayBuffer(file);
  };

  const generatePDF = () => {
    if (!invoiceData) return;
    const { client, items, invoiceNumber, date, dueDate } = invoiceData;

    const doc = new jsPDF();
    const margin = 15;
    let y = 20;

    // --- HEADER ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("InvoiceGen Pvt. Ltd.", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("123 Business Park, Mumbai, India", margin, y + 6);
    doc.text("GSTIN: 27ABCDE1234F2Z5", margin, y + 12);

    // Invoice Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("INVOICE", 160, y);

    // --- CLIENT & INVOICE INFO BOX ---
    const boxY = y + 20;
    doc.setDrawColor(200);
    doc.rect(margin, boxY, 90, 40); // Bill To
    doc.rect(115, boxY, 80, 40); // Invoice Info

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Bill To:", margin + 3, boxY + 6);
    doc.setFont("helvetica", "normal");

    // Text wrapping for client info
    const clientNameLines = doc.splitTextToSize(client.name, 85);
    const clientEmailLines = doc.splitTextToSize(client.email, 85);
    const clientAddressLines = doc.splitTextToSize(client.address, 85);

    let clientY = boxY + 12;
    clientNameLines.forEach((line) => {
      doc.text(line, margin + 3, clientY);
      clientY += 4;
    });
    clientEmailLines.forEach((line) => {
      doc.text(line, margin + 3, clientY);
      clientY += 4;
    });
    clientAddressLines.forEach((line) => {
      doc.text(line, margin + 3, clientY);
      clientY += 4;
    });

    doc.setFont("helvetica", "bold");
    doc.text("Invoice #:", 118, boxY + 6);
    doc.text("Date:", 118, boxY + 14);
    doc.text("Due Date:", 118, boxY + 22);
    doc.setFont("helvetica", "normal");
    doc.text(String(invoiceNumber), 145, boxY + 6);
    doc.text(date, 145, boxY + 14);
    doc.text(dueDate, 145, boxY + 22);

    // --- TABLE WITH PROPER COLUMN WIDTHS ---
    const startY = boxY + 55;
    const rowHeight = 12; // Increased for better text fitting
    const tableWidth = 180;
    const colWidths = [12, 85, 25, 28, 30]; // Adjusted widths
    const colXStart = [
      margin,
      margin + 12,
      margin + 97,
      margin + 122,
      margin + 150,
    ];

    // Table Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setFillColor(230);
    doc.rect(margin, startY - 8, tableWidth, rowHeight, "F");

    const headers = ["#", "Description", "Qty", "Unit Price", "Total"];
    headers.forEach((h, i) => {
      if (i >= 2) {
        // Right align numbers
        const textWidth = doc.getTextWidth(h);
        doc.text(h, colXStart[i] + colWidths[i] - textWidth - 2, startY - 2);
      } else {
        doc.text(h, colXStart[i] + 2, startY - 2);
      }
    });

    // Table Rows with text wrapping
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    let currentY = startY + 4;

    items.forEach((item, idx) => {
      // Calculate row height needed for wrapped text
      const descriptionLines = doc.splitTextToSize(
        item.description,
        colWidths[1] - 4
      );
      const neededHeight = Math.max(rowHeight, descriptionLines.length * 4 + 4);

      // Draw row background
      doc.setFillColor(idx % 2 === 0 ? 245 : 255);
      doc.rect(margin, currentY - 2, tableWidth, neededHeight, "F");

      // Draw cell borders
      doc.setDrawColor(200);
      doc.setLineWidth(0.1);
      colXStart.forEach((x, i) => {
        if (i < colXStart.length - 1) {
          doc.line(
            x + colWidths[i],
            currentY - 2,
            x + colWidths[i],
            currentY + neededHeight - 2
          );
        }
      });

      // Row number
      doc.text(String(idx + 1), colXStart[0] + 2, currentY + 3);

      // Description with wrapping
      descriptionLines.forEach((line, lineIdx) => {
        doc.text(line, colXStart[1] + 2, currentY + 3 + lineIdx * 4);
      });

      // Quantity (right aligned)
      const qtyText = String(item.quantity);
      const qtyWidth = doc.getTextWidth(qtyText);
      doc.text(
        qtyText,
        colXStart[2] + colWidths[2] - qtyWidth - 2,
        currentY + 3
      );

      // Unit Price (right aligned)
      const unitText = `$ ${item.unitPrice}`;
      const unitWidth = doc.getTextWidth(unitText);
      doc.text(
        unitText,
        colXStart[3] + colWidths[3] - unitWidth - 2,
        currentY + 3
      );

      // Total (right aligned)
      const totalText = `$ ${item.total}`;
      const totalWidth = doc.getTextWidth(totalText);
      doc.text(
        totalText,
        colXStart[4] + colWidths[4] - totalWidth - 2,
        currentY + 3
      );

      // Draw bottom border for this row
      doc.line(
        margin,
        currentY + neededHeight - 2,
        margin + tableWidth,
        currentY + neededHeight - 2
      );

      currentY += neededHeight;
    });

    // --- TOTALS SECTION ---
    const subtotal = items.reduce((sum, i) => sum + i.total, 0);
    const tax = subtotal * 0.18;
    const grandTotal = subtotal + tax;

    // Draw separator line
    doc.setDrawColor(100);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY + 2, margin + tableWidth, currentY + 2);
    currentY += 8;

    // Totals with proper alignment
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);

    const totals = [
      { label: "Subtotal", value: subtotal },
      { label: "GST (18%)", value: tax },
      { label: "Total", value: grandTotal },
    ];

    totals.forEach((t, idx) => {
      if (idx === 2) {
        // Make final total more prominent
        doc.setFontSize(10);
        doc.setDrawColor(100);
        doc.line(colXStart[3], currentY - 2, margin + tableWidth, currentY - 2);
      }

      // Label (left aligned in description area)
      doc.text(t.label, colXStart[3] + 2, currentY + 3);

      // Value (right aligned in total column)
      const valueText = `$ ${t.value}`;
      const valueWidth = doc.getTextWidth(valueText);
      doc.text(
        valueText,
        colXStart[4] + colWidths[4] - valueWidth - 2,
        currentY + 3
      );

      currentY += idx === 2 ? 8 : 6;
    });

    // --- FOOTER ---
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    const footerText =
      "Please make payment within 7 days. Thank you for your business!";
    const footerLines = doc.splitTextToSize(footerText, 180);

    let footerY = 270;
    footerLines.forEach((line) => {
      doc.text(line, margin, footerY);
      footerY += 4;
    });

    doc.save(`Invoice_${invoiceNumber}.pdf`);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f6f8",
        fontFamily: "'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        paddingBottom: 80,
      }}
    >
      {/* Navbar */}
      <nav
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 40px",
          background: "#fff",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <h1
          style={{
            fontSize: 28,
            fontWeight: "700",
            color: "#1e293b",
            margin: 0,
          }}
        >
          InvoiceGen
        </h1>
      </nav>

      {/* Upload Section */}
      {!invoiceData ? (
        <div
          style={{
            textAlign: "center",
            marginTop: 80,
            padding: "0 20px",
            maxWidth: 800,
            margin: "80px auto 0",
          }}
        >
          <h1
            style={{
              fontSize: 48,
              fontWeight: "800",
              color: "#1e293b",
              lineHeight: 1.2,
              marginBottom: 20,
            }}
          >
            Generate Invoices in Seconds
          </h1>
          <p
            style={{
              fontSize: 18,
              color: "#475569",
              marginTop: 20,
              marginBottom: 40,
              lineHeight: 1.6,
              maxWidth: 600,
              margin: "20px auto 40px",
            }}
          >
            Upload your Excel file and instantly get professional, export-ready
            invoices with our streamlined generator.
          </p>

          <label
            style={{
              display: "inline-block",
              padding: "16px 32px",
              background: "#fff",
              color: "#3b82f6",
              borderRadius: 12,
              cursor: "pointer",
              fontWeight: "700",
              fontSize: 16,
              transition: "all 0.3s ease",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.05)",
              border: "1px solid #e5e7eb",
            }}
          >
            📄 Upload Excel File
            <input type="file" hidden onChange={handleUpload} />
          </label>
        </div>
      ) : (
        <div
          style={{
            maxWidth: 1000,
            margin: "40px auto",
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 12px 40px rgba(0,0,0,0.06)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "32px 40px",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 28,
              }}
            >
              <h1
                style={{
                  fontSize: 34,
                  fontWeight: "800",
                  margin: 0,
                  color: "#1e293b",
                }}
              >
                INVOICE
              </h1>
              <button
                onClick={generatePDF}
                style={{
                  padding: "12px 24px",
                  background: "#3b82f6",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: 14,
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 16px rgba(59,130,246,0.3)",
                }}
              >
                📥 Download PDF
              </button>
            </div>

            {/* Client & Invoice Info */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 40,
                alignItems: "start",
              }}
            >
              {/* Bill To */}
              <div>
                <h3
                  style={{
                    marginBottom: 14,
                    fontSize: 14,
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    color: "#64748b",
                  }}
                >
                  BILL TO
                </h3>
                <div
                  style={{
                    background: "#f9fafb",
                    padding: 20,
                    borderRadius: 12,
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 8px 0",
                      fontWeight: "600",
                      fontSize: 16,
                      color: "#1e293b",
                    }}
                  >
                    {invoiceData.client.name}
                  </p>
                  <p style={{ margin: "0 0 6px 0", color: "#475569" }}>
                    {invoiceData.client.email}
                  </p>
                  <p style={{ margin: 0, color: "#475569" }}>
                    {invoiceData.client.address}
                  </p>
                </div>
              </div>

              {/* Invoice Info */}
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    background: "#f9fafb",
                    padding: 20,
                    borderRadius: 12,
                  }}
                >
                  {[
                    {
                      label: "Invoice Number",
                      value: invoiceData.invoiceNumber,
                    },
                    { label: "Date", value: invoiceData.date },
                    { label: "Due Date", value: invoiceData.dueDate },
                  ].map((info, idx) => (
                    <div key={idx} style={{ marginBottom: 12 }}>
                      <span
                        style={{
                          display: "block",
                          fontSize: 12,
                          fontWeight: "600",
                          textTransform: "uppercase",
                          letterSpacing: "1px",
                          color: "#64748b",
                          marginBottom: 4,
                        }}
                      >
                        {info.label}
                      </span>
                      <span
                        style={{
                          fontSize: 16,
                          fontWeight: "700",
                          color: "#1e293b",
                        }}
                      >
                        {info.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div style={{ padding: "40px" }}>
            <div
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid #e5e7eb",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f9fafb" }}>
                    {["#", "Description", "Qty", "Unit Price", "Total"].map(
                      (h, i) => (
                        <th
                          key={i}
                          style={{
                            padding: "18px 24px",
                            textAlign: i >= 2 ? "right" : "left",
                            fontWeight: "700",
                            fontSize: 14,
                            color: "#1e293b",
                            borderBottom: "2px solid #e5e7eb",
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.items.map((item, idx) => (
                    <tr
                      key={idx}
                      style={{
                        background: idx % 2 === 0 ? "#fff" : "#f9fafb",
                      }}
                    >
                      <td
                        style={{
                          padding: "16px 24px",
                          fontSize: 14,
                          fontWeight: "600",
                          color: "#475569",
                        }}
                      >
                        {idx + 1}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          fontSize: 15,
                          fontWeight: "500",
                          color: "#1e293b",
                        }}
                      >
                        {item.description}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          textAlign: "center",
                          fontSize: 15,
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        {item.quantity}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          textAlign: "right",
                          fontSize: 15,
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        ₹{item.unitPrice.toFixed(2)}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          textAlign: "right",
                          fontSize: 15,
                          fontWeight: "700",
                          color: "#1e293b",
                        }}
                      >
                        ₹{item.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Section */}
            <div
              style={{
                marginTop: 32,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  background: "#3b82f6",
                  padding: "24px 32px",
                  borderRadius: 12,
                  color: "#fff",
                  minWidth: 280,
                  textAlign: "right",
                  boxShadow: "0 8px 24px rgba(59, 130, 246, 0.2)",
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    opacity: 0.9,
                    marginBottom: 8,
                  }}
                >
                  Total Amount
                </div>
                <div style={{ fontSize: 28, fontWeight: "800" }}>
                  ₹
                  {invoiceData.items
                    .reduce((sum, item) => sum + item.total, 0)
                    .toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
