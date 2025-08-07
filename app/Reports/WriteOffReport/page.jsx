"use client";
import { useContext, useEffect, useState } from "react";
import { FaFilePdf, FaFileExcel, FaSearch, FaCalendarAlt } from "react-icons/fa";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "jspdf-autotable";
import { UserContext } from "@/app/context/UserContext";
import Axioscall from "@/app/Service/Axioscall";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function WriteOffReport() {
  // Get current date and one month ago for default values
  const today = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);
  
  // Format dates as YYYY-MM-DD for API
  const formatDateForAPI = (date) => {
    return date.toISOString().split('T')[0];
  };
  
  // Format dates as DD-MM-YYYY for display
  const formatDateForDisplay = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };
  
  // Convert DD-MM-YYYY to YYYY-MM-DD for API
  const convertToAPIDate = (dateString) => {
    if (!dateString) return '';
    const [day, month, year] = dateString.split('-');
    return `${year}-${month}-${day}`;
  };
  
  // Convert YYYY-MM-DD to DD-Month-YYYY for display
  const convertToDisplayDate = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    const monthName = monthNames[parseInt(month) - 1] || month;
    return `${day}-${monthName}-${year}`;
  };
  
  const defaultFromDate = formatDateForAPI(oneMonthAgo);
  const defaultToDate = formatDateForAPI(today);

  const { branches, selectedBranch, user } = useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
  
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState(defaultFromDate);
  const [toDate, setToDate] = useState(defaultToDate);
  const [fromDateDisplay, setFromDateDisplay] = useState(formatDateForDisplay(oneMonthAgo));
  const [toDateDisplay, setToDateDisplay] = useState(formatDateForDisplay(today));
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  const clearFilters = () => {
    setSearchTerm("");
    setFromDate(defaultFromDate);
    setToDate(defaultToDate);
    setFromDateDisplay(formatDateForDisplay(oneMonthAgo));
    setToDateDisplay(formatDateForDisplay(today));
    setCurrentPage(1);
    fetchData(); // Re-fetch with default dates
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      console.log("Fetching Write-Off Report with params:", {
        FromDate: fromDate,
        ToDate: toDate,
        BranchId: selectedBranchId
      });

      const params = {
        FromDate: fromDate,
        ToDate: toDate,
      };

      if (selectedBranchId && selectedBranchId > 0) {
        params.BranchId = selectedBranchId;
      }

      console.log("Final API params:", params);

      const response = await Axioscall("GET", "WriteOffItemReport", params);

      console.log("WriteOffItemReport API Response:", response);
      console.log("WriteOffItemReport API Data:", response.data);

      let resultData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data?.data?.data)
        ? response.data.data.data
        : [];

      console.log("Extracted resultData:", resultData);

      const processedData = resultData.map((item) => ({
        itemId: item.itemId || 0,
        itemName: item.itemName || "N/A",
        branchName: item.branchName || "N/A",
        openingStock: item.openingStock || 0,
        purchaseQuantity: item.purchaseQuantity || 0,
        issueQuantity: item.issueQuantity || 0,
        returnQuantity: item.returnQuantity || 0,
        currentStock: item.currentStock === null ? 0 : item.currentStock || 0,
        writeOffQuantity: item.writeOffQuantity || 0,
        pendingQuantity: item.pendingQuantity || 0,
        itemQuantity: item.itemQuantity || 0,
        remark: item.remark || "-",
        writeOffDate: item.writeOffDate ? convertToDisplayDate(item.writeOffDate.split("T")[0]) : "N/A",
        userName: item.userName || "-",
      }));

      console.log("Processed Write-Off Data:", processedData);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Write-Off Report:", error);
      console.error("Error details:", error.response?.data || error.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial load - fetch default data
  useEffect(() => {
    fetchData();
  }, [selectedBranchId]);

  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      val?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

const exportToPDF = async () => {
  if (typeof window === "undefined") return;

  const jsPDF = (await import("jspdf")).default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Write-Off Report", 14, 20);

  // Add date range and user/branch info
  doc.setFontSize(10);

  const dateRangeText = `Date Range: ${convertToDisplayDate(fromDate)} to ${convertToDisplayDate(toDate)}`;
  doc.text(dateRangeText, 14, 30);

  const userInfo = `User: ${user?.Name || user?.UserName || 'N/A'}`;
  const branchInfo = `Branch: ${selectedBranchObj?.name || 'N/A'}`;
  const rightText = `${userInfo} | ${branchInfo}`;

  const pageWidth = doc.internal.pageSize.width;
  const rightMargin = 14;
  const textWidth = doc.getTextWidth(rightText);
  const rightX = pageWidth - rightMargin - textWidth;

  doc.text(rightText, rightX, 30);

  // Table columns (matching visible UI table)
  const tableColumn = [
    "SINO",
    "Item",
    "Branch",
    "Quantity",
    "Remarks",
    "Write-Off Date",
    "User"
  ];

  const tableRows = filteredData.map((row, index) => [
    index + 1,
    row.itemName,
    row.branchName,
    row.itemQuantity,
    row.remark,
    row.writeOffDate,
    row.userName
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 8 },
  });

  doc.save("Write_off_Report.pdf");
};


const exportToExcel = () => {
  const exportData = filteredData.map((row, index) => ({
    "SINO": index + 1,
    "Item": row.itemName,
    "Branch": row.branchName,
    "Quantity": row.itemQuantity,
    "Remarks": row.remark,
    "Write-Off Date": row.writeOffDate,
    "User": row.userName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Write-off Report");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const dataBlob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(dataBlob, "Write_off_Report.xlsx");
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-rose-600 mb-6 text-center">
          Write-Off Report
        </h1>

        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            {/* Search Input */}
            <div className="flex items-center flex-1 min-w-[200px]">
              <FaSearch className="text-gray-500 mr-3" />
              <input
                type="text"
                placeholder="Search by any field..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="flex-grow bg-transparent outline-none text-gray-700"
              />
            </div>

            {/* Date Filters */}
            <div className="flex items-center gap-2">
              <div className="relative">
{/* From Date */}
<input
  type="date"
  value={fromDate}
  onChange={(e) => {
    const value = e.target.value;
    setFromDate(value); // API-friendly value
    setFromDateDisplay(convertToDisplayDate(value)); // Display-friendly string
  }}
  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
/>

<span className="text-gray-500">to</span>

{/* To Date */}
<input
  type="date"
  value={toDate}
  onChange={(e) => {
    const value = e.target.value;
    setToDate(value);
    setToDateDisplay(convertToDisplayDate(value));
  }}
  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
/>

               
              </div>
            </div>

            {/* Search & Clear Buttons */}
            <button
              onClick={() => {
                setCurrentPage(1);
                fetchData();
              }}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm flex items-center gap-1"
            >
              <FaSearch className="text-xs" />
              Search
            </button>

            <button
              onClick={clearFilters}
              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[400px] border rounded-lg">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <WonderlaLoader />
            </div>
          ) : (
          <table className="w-full table-auto border-collapse">
            <thead className="sticky top-0 bg-rose-100 text-gray-700">
              <tr className="text-left">
                <th className="p-3">SINO</th>
                <th className="p-3">Item</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Remarks</th>
                <th className="p-3">Write-Off Date</th>
                <th className="p-3">User</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr key={index} className="border-b hover:bg-rose-50 transition">
                    <td className="p-3">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-3">{row.itemName}</td>
                    <td className="p-3">{row.branchName}</td>
                    <td className="p-3">{row.itemQuantity}</td>
                    <td className="p-3">{row.remark}</td>
                    <td className="p-3">
                      {row.writeOffDate?.includes("T")
                        ? row.writeOffDate.split("T")[0]
                        : row.writeOffDate}
                    </td>
                    <td className="p-3">{row.userName}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center p-4 text-gray-500">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <span className="text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 bg-rose-500 text-white rounded disabled:opacity-50 hover:bg-rose-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-rose-500 text-white rounded disabled:opacity-50 hover:bg-rose-600"
            >
              Next
            </button>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-4 mt-6 justify-center">
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            <FaFilePdf /> Export PDF
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
          >
            <FaFileExcel /> Export Excel
          </button>
        </div>
      </div>
    </div>
  );
}