"use client";
import React, { useRef, useContext } from "react";
import { FaPrint } from "react-icons/fa";
import { UserContext } from "@/app/context/UserContext";

// Helper to pad strings for alignment
function pad(str, length, align = 'left') {
  str = str || '';
  if (str.length >= length) return str.slice(0, length);
  if (align === 'right') return ' '.repeat(length - str.length) + str;
  if (align === 'center') {
    const total = length - str.length;
    const left = Math.floor(total / 2);
    const right = total - left;
    return ' '.repeat(left) + str + ' '.repeat(right);
  }
  return str + ' '.repeat(length - str.length);
}

// Helper to get time in 12-hour format
function getTime(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '-';
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours === 0 ? 12 : hours;
  const hoursStr = hours.toString().padStart(2, '0');
  return `${hoursStr}:${minutes} ${ampm}`;
}

function buildSlipText({ companyName, branchName, slipType, issueData, currentUser, formatDate }) {
  const lineWidth = 36; // Adjusted for better fit
  let lines = [];

  lines.push(pad(`${companyName}, ${branchName}`, lineWidth, 'center'));
  lines.push(pad(slipType, lineWidth, 'center'));
  lines.push('');
  lines.push(
    pad(`No: ${issueData.NumberFormat}`, 16) +
    pad(`${formatDate(issueData.IssueDate)} ${getTime(issueData.IssueDate)}`, 20)
  );
  lines.push(
    pad(`Contractor: ${issueData.ContractorName}`, 20) +
    pad(`${currentUser?.Name || currentUser?.Username || 'Current User'}`, 16, 'right')
  );
  lines.push(`Received by: ${issueData.ContractorEmployee || '-'}`);
  lines.push('-'.repeat(lineWidth));
  lines.push(pad('Item Name', 24) + pad('Issue Qty', 12, 'right'));
  lines.push('-'.repeat(lineWidth));
  if (issueData.IssuedItems && issueData.IssuedItems.length > 0) {
    for (const item of issueData.IssuedItems) {
      lines.push(
        pad(item.asItemName || '-', 24) +
        pad(item.Quantity?.toString() || '0', 12, 'right')
      );
    }
  } else {
    lines.push(pad('No items found', 24) + pad('-', 12, 'right'));
  }
  lines.push('-'.repeat(lineWidth));
  lines.push(pad('Thank you!', lineWidth, 'center'));
  return lines.join('\n');
}

const SlipPrinter = ({ issueData, onClose, currentUser, slipType = "Tool Issue Slip", companyName = "Wonderla Holiday Limited", selectedBranch }) => {
  const printRef = useRef();
  const { branches } = useContext(UserContext);

  // Helper to get selected branch code from localStorage if not provided
  const getSelectedBranchFromStorage = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("selectedBranch");
    }
    return null;
  };

  const selectedBranchCode = selectedBranch || getSelectedBranchFromStorage();

  // Remove getBranchName and use issueData.BranchName directly

  // Format date to show short year (e.g., 31-07-25 instead of 31-07-2025)
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2); // Get last 2 digits
    return `${day}-${month}-${year}`;
  };

  const slipText = buildSlipText({
    companyName,
    branchName: issueData.BranchName || '_',
    slipType,
    issueData,
    currentUser,
    formatDate,
  });

  const handlePrint = () => {
    const printContent = `<pre style='font-family: Courier, monospace; font-size: 10px;'>${slipText.trimEnd()}</pre>`;
    const win = window.open('', '', 'height=600,width=400');
    win.document.write(`
      <html>
        <body>
          ${printContent}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.onafterprint = window.close;
              }, 300);
            }
          </script>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    // Do NOT call onClose() here; let the print window close itself
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.25)' }}>
      <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)', width: '100%', maxWidth: 400, padding: 24, position: 'relative' }}>
        <div style={{ background: '#2563eb', borderRadius: '16px 16px 0 0', padding: '16px 24px', color: 'white', textAlign: 'center', margin: '-24px -24px 24px -24px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 'bold' }}>Print {slipType}</h2>
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: '#4b5563', fontSize: 14, marginBottom: 8 }}>Preview of what will be printed:</div>
          <div style={{ border: '1px solid #d1d5db', padding: 16, background: '#f9fafb', borderRadius: 8, maxHeight: 384, overflowY: 'auto' }}>
            <pre ref={printRef} style={{ fontFamily: 'Courier, monospace', fontSize: 12, margin: 0 }}>{slipText}</pre>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button
            onClick={onClose}
            style={{ padding: '8px 16px', color: '#4b5563', background: 'none', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            style={{ padding: '8px 16px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 4, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          >
            <FaPrint />
            Print Slip
          </button>
        </div>
      </div>
    </div>
  );
};

export default SlipPrinter; 