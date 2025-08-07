"use client";
import { useContext, useState, useEffect } from "react";
import { UserContext } from "../../context/UserContext";
import Axioscall from "@/app/Service/Axioscall";
import {
  FaFilePdf,
  FaFileExcel,
  FaSearch,
  FaCalendarAlt,
} from "react-icons/fa";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ReturnTransactionReport() {
  // Get current date and one month ago for default values
  const today = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);

  // Format dates as YYYY-MM-DD for API
  const formatDateForAPI = (date) => {
    return date.toISOString().split("T")[0];
  };

  // Format dates as DD-MM-YYYY for display
  const formatDateForDisplay = (date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Convert DD-MM-YYYY to YYYY-MM-DD for API
  const convertToAPIDate = (dateString) => {
    if (!dateString) return "";
    const [day, month, year] = dateString.split("-");
    return `${year}-${month}-${day}`;
  };

  // Convert YYYY-MM-DD to DD-Month-YYYY for display
  const convertToDisplayDate = (dateString) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const monthName = monthNames[parseInt(month) - 1] || month;
    return `${day}-${monthName}-${year}`;
  };

  const defaultFromDate = formatDateForAPI(oneMonthAgo);
  const defaultToDate = formatDateForAPI(today);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { branches, selectedBranch, user } = useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;
  const [fromDate, setFromDate] = useState(defaultFromDate);
const [toDate, setToDate] = useState(defaultToDate);
const [fromDateDisplay, setFromDateDisplay] = useState(defaultFromDate); // use YYYY-MM-DD
const [toDateDisplay, setToDateDisplay] = useState(defaultToDate);       // use YYYY-MM-DD


  const fetchData = async () => {
    setLoading(true);
    try {
      console.log("Fetching Return Transaction Report with params:", {
        FromDate: fromDate,
        ToDate: toDate,
        BranchId: selectedBranchId,
      });

      const params = {
        FromDate: fromDate,
        ToDate: toDate,
      };

      if (selectedBranchId && selectedBranchId > 0) {
        params.BranchId = selectedBranchId;
      }

      console.log("Final API params:", params);

      const response = await Axioscall(
        "GET",
        "ReturnTransactionReport",
        params
      );

      console.log("ReturnTransactionReport API Response:", response);
      console.log("ReturnTransactionReport API Data:", response.data);

      let resultData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data?.data?.data)
        ? response.data.data.data
        : [];

      console.log("Extracted resultData:", resultData);

      const processedData = resultData.map((item) => ({
        returnNo: item.returnNo || "N/A",
        slipNo: item.slipNo || "N/A",
        returnDate: item.returnDate
          ? convertToDisplayDate(item.returnDate.split("T")[0])
          : "N/A",
        contractorName: item.contractorName || "N/A",
        branch: item.branchName || "N/A",
        itemList: item.itemList || [],
      }));

      console.log("Processed Return Transaction Data:", processedData);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching ReturnTransactionReport:", error);
      console.error("Error details:", error.response?.data || error.message);
      console.error("Error status:", error.response?.status);
      console.error("Error statusText:", error.response?.statusText);

      // Show more specific error information
      if (error.response?.data?.error) {
        console.error("Backend error:", error.response.data.error);
      }

      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedBranchId]);

  const fetchReturnTransactionReport = () => {
    fetchData();
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFromDate(defaultFromDate);
    setToDate(defaultToDate);
    setFromDateDisplay(formatDateForDisplay(oneMonthAgo));
    setToDateDisplay(formatDateForDisplay(today));
    setCurrentPage(1);
    // API call will be triggered by useEffect when state changes
  };

  // Filter by search term only (date filtering is handled by API)
  const filteredData = data.filter((row) => {
    // Text search filter
    const textMatch = Object.values(row).some(
      (value) =>
        value &&
        value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    return textMatch;
  });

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
    doc.text("Return Transaction Report", 14, 20);

    // Add date range info and user/branch info on the same row
    if (fromDate || toDate) {
      doc.setFontSize(10);

      // Date range on the left
      let dateRangeText = "Date Range: ";
      if (fromDate && toDate) {
        dateRangeText += `${convertToDisplayDate(
          fromDate
        )} to ${convertToDisplayDate(toDate)}`;
      } else if (fromDate) {
        dateRangeText += `From ${convertToDisplayDate(fromDate)}`;
      } else if (toDate) {
        dateRangeText += `Until ${convertToDisplayDate(toDate)}`;
      }
      doc.text(dateRangeText, 14, 30);

      // User and branch info on the right
      const userInfo = `User: ${user?.Name || user?.UserName || "N/A"}`;
      const branchInfo = `Branch: ${selectedBranchObj?.name || "N/A"}`;
      const rightText = `${userInfo} | ${branchInfo}`;

      // Calculate position to align to the right
      const pageWidth = doc.internal.pageSize.width;
      const rightMargin = 14;
      const textWidth = doc.getTextWidth(rightText);
      const rightX = pageWidth - rightMargin - textWidth;

      doc.text(rightText, rightX, 30);
    }

    const tableColumn = [
      "SINO",
      "Slip Number",
      "Contractor Name",
      "Return Date",
      "Branch Name",
      "Item List",
    ];

    const tableRows = filteredData.map((row, index) => [
      index + 1,
      row.slipNo,
      row.contractorName,
      row.returnDate,
      row.branch,
      row.itemList
        .map((item) => `${item.itemName} (${item.itemQuantity})`)
        .join(", "),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: fromDate || toDate ? 40 : 30,
      styles: { fontSize: 8 },
    });

    doc.save("Return_Transaction_Report.pdf");
  };

const exportToExcel = () => {
  const excelRows = filteredData.map((row, index) => ({
    SINO: index + 1,
    "Slip Number": row.slipNo,
    "Contractor Name": row.contractorName,
    "Return Date": row.returnDate,
    "Branch Name": row.branch,
    "Item List": row.itemList
      .map((item) => `${item.itemName} (${item.itemQuantity})`)
      .join(", "),
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Return Transactions");
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(blob, "Return_Transaction_Report.xlsx");
};

  const handlePDFExport = () => {
    setShowConfirmModal(false);
    exportToPDF();
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-green-700 mb-6 text-center">
          Return Transaction Report
        </h1>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            <div className="flex items-center flex-1 min-w-[200px]">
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

            <div className="flex items-center gap-2">
              <div className="relative">
           <input
  type="date"
  placeholder="DD-MM-YYYY"
  value={fromDateDisplay}
  onChange={(e) => {
    const value = e.target.value;
    setFromDateDisplay(value);
    setFromDate(value);
  }}
  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
/>
 </div>
 <span className="text-gray-500">to</span>
<div className="relative">
<input
  type="date"
  value={toDateDisplay}
  onChange={(e) => {
    const value = e.target.value;
    setToDateDisplay(value);
    setToDate(value);
  }}
  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
/>
</div>


              
             
              <button
                onClick={() => {
                  setCurrentPage(1);
                  fetchReturnTransactionReport();
                }}
                className="px-4 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition text-sm flex items-center gap-1"
              >
                <FaSearch className="text-xs" /> Search
              </button>
            </div>

            <button
              onClick={clearFilters}
              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition text-sm"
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
              <thead className="sticky top-0 bg-green-100 text-gray-700">
                <tr className="text-left">
                  <th className="p-3">SINO</th>
                  <th className="p-3">Slip Number</th>
                  <th className="p-3">Contractor Name</th>
                  <th className="p-3">Return Date</th>
                  <th className="p-3">Branch Name</th>
                  <th className="p-3">Item List</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((row, index) => (
                    <tr
                      key={index}
                      className="border-b hover:bg-green-50 transition"
                    >
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">{row.slipNo}</td>
                      <td className="p-3">{row.contractorName}</td>
                      <td className="p-3">{row.returnDate}</td>
                      <td className="p-3">{row.branch}</td>
                      <td className="p-3">
                        {Array.isArray(row.itemList)
                          ? row.itemList.map((item, i) => (
                              <div key={i}>
                                {item.itemName} ({item.itemQuantity})
                              </div>
                            ))
                          : "-"}
                      </td>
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
            Page {currentPage} of {totalPages} ({filteredData.length} records)
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-3 py-1 bg-green-500 text-white rounded disabled:opacity-50 hover:bg-green-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-green-500 text-white rounded disabled:opacity-50 hover:bg-green-600"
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
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            <FaFileExcel /> Export Excel
          </button>
        </div>
      </div>
 
    </div>
  );
}
