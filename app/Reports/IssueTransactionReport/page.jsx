"use client";
import { useState, useEffect, useContext } from "react";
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
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "../../context/UserContext";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function IssueTransactionReport() {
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

  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(defaultFromDate);
  const [toDate, setToDate] = useState(defaultToDate);
const [fromDateDisplay, setFromDateDisplay] = useState(defaultFromDate); // use YYYY-MM-DD
const [toDateDisplay, setToDateDisplay] = useState(defaultToDate);       // use YYYY-MM-DD
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  // Function to fetch Issue Transaction Report data
  const fetchIssueTransactionReport = async () => {
    setLoading(true);
    try {
      console.log("Fetching Issue Transaction Report with params:", {
        FromDate: fromDate,
        ToDate: toDate,
        BranchId: selectedBranchId,
      });

      // Build query parameters
      const params = {
        FromDate: fromDate,
        ToDate: toDate,
      };

      if (selectedBranchId && selectedBranchId > 0) {
        params.BranchId = selectedBranchId;
      }

      console.log("Final API params:", params);

      const response = await Axioscall("GET", "IssueTransactionReport", params);

      console.log("IssueTransactionReport API Response:", response);
      console.log("IssueTransactionReport API Data:", response.data);

      let resultData = [];
      console.log("Raw response.data:", response.data);
      console.log("response.data type:", typeof response.data);
      console.log("Is response.data array:", Array.isArray(response.data));

      if (response.data && Array.isArray(response.data)) {
        resultData = response.data;
        console.log("Using response.data directly");
      } else if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        resultData = response.data.data;
        console.log("Using response.data.data");
      } else if (
        response.data &&
        response.data.data &&
        response.data.data.data &&
        Array.isArray(response.data.data.data)
      ) {
        resultData = response.data.data.data;
        console.log("Using response.data.data.data");
      } else {
        resultData = [];
        console.log("No valid data structure found");
      }

      console.log("Extracted resultData:", resultData);
      console.log("ResultData length:", resultData.length);

      
      // Process the data to handle null values and map field names
      const processedData = resultData.map((item) => {
        console.log("Processing item:", item);

        // Format the issue date
        const formatDate = (dateString) => {
          if (!dateString) return "";
          try {
            const date = new Date(dateString);
            return date.toLocaleString("en-IN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            });
          } catch (error) {
            return dateString;
          }
        };

        return {
          slipNo: item.slipNo || item.NumberFormat || "",
          issueDate: item.issueDate? convertToDisplayDate(item.issueDate.split("T")[0]) : "",
          contractorName: item.contractorName || item.ContractorName || "",
          issuedBy: item.issuedBy || item.IssuedBy || "",
          branchName: item.branchName || item.BranchName || "",
          itemList: Array.isArray(item.itemList || item.ItemList)
            ? (item.itemList || item.ItemList)
                .map((i) => `${i.itemName} (${i.itemQuantity})`)
                .join(", ")
            : item.itemList || item.ItemList || "",
          remark: item.remark || item.Remark || "",
        };
      });

      console.log("Processed Issue Transaction Data:", processedData);
      console.log("Setting data with length:", processedData.length);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Issue Transaction Report:", error);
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

  // Fetch data when component mounts or when branch changes
  useEffect(() => {
    fetchIssueTransactionReport();
  }, [selectedBranchId]);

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

  // Pagination logic
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setFromDate(defaultFromDate);
    setToDate(defaultToDate);
    setFromDateDisplay(formatDateForDisplay(oneMonthAgo));
    setToDateDisplay(formatDateForDisplay(today));
    setCurrentPage(1);
    // API call will be triggered by useEffect when state changes
  };

  // Export to PDF
const exportToPDF = async () => {
  try {
    if (typeof window === "undefined") return;

    const jsPDFModule = await import("jspdf");
    const autoTableModule = await import("jspdf-autotable");

    const doc = new jsPDFModule.default();
    doc.setFontSize(16);
    doc.text("Issue Transaction Report", 14, 20);

    const tableColumn = [
      "SINO",
      "Slip No",
      "Contractor Name",
      "Issued By",
      "Issue Date",
      "Branch",
      "Item List",
      "Remark",
    ];

    const tableRows = filteredData.map((row, index) => [
      index + 1,
      row.slipNo,
      row.contractorName,
      row.issuedBy,
      row.issueDate,
      row.branchName,
      row.itemList,
      row.remark,
    ]);

    autoTableModule.default(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      styles: { fontSize: 8 },
    });

    doc.save("Issue_Transaction_Report.pdf");
  } catch (err) {
    console.error("PDF export error:", err);
  }
};


  // Export to Excel
 const exportToExcel = () => {
  const dataWithSINO = filteredData.map((row, index) => ({
    SINO: index + 1, // <-- Add this
    "Slip No": row.slipNo,
    "Contractor Name": row.contractorName,
    "Issued By": row.issuedBy,
    "Issue Date": row.issueDate,
    Branch: row.branchName,
    "Item List": row.itemList,
    Remark: row.remark,
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataWithSINO);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Issue Transaction");
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "Issue_Transaction_Report.xlsx");
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-blue-700 mb-6 text-center">
          Issue Transaction Report
        </h1>

        {/* Search and Filter Section - All in one row */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            {/* Text Search */}
            <div className="flex items-center flex-1 min-w-[200px]">
              <FaSearch className="text-gray-500 mr-3" />
              <input
                type="text"
                placeholder="Search by slip number, contractor, branch, item, etc..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="flex-grow bg-transparent outline-none text-gray-700"
              />
            </div>

            {/* Date Range Filters */}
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
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                </div>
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
              {/* Search Button */}
              <button
                onClick={() => {
                  setCurrentPage(1);
                  fetchIssueTransactionReport();
                }}
                className="px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition text-sm flex items-center gap-1"
              >
                <FaSearch className="text-xs" />
                Search
              </button>
            </div>

            {/* Clear Filters Button */}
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
              <thead className="sticky top-0 bg-blue-100 text-gray-700">
                <tr className="text-left">
                  <th className="p-3">SINO</th>
                  <th className="p-3">Slip No</th>
                  <th className="p-3">Contractor Name</th>
                  <th className="p-3">Issued By</th>
                  <th className="p-3">Issue Date</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Item List</th>
                  <th className="p-3">Remark</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((row, index) => (
                    <tr
                      key={index}
                      className="border-b hover:bg-blue-50 transition"
                    >
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3 font-semibold text-blue-600">
                        {row.slipNo}
                      </td>
                      <td className="p-3">{row.contractorName}</td>
                      <td className="p-3">{row.issuedBy}</td>
                      <td className="p-3">{row.issueDate}</td>
                      <td className="p-3">{row.branchName}</td>
                      <td className="p-3">
                        <details className="cursor-pointer">
                          <summary className="text-blue-600 hover:text-blue-800">
                            {row.itemList.split(",").length} items
                          </summary>
                          <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                            {row.itemList.split(",").map((item, idx) => (
                              <div key={idx} className="py-1">
                                {item.trim()}
                              </div>
                            ))}
                          </div>
                        </details>
                      </td>
                      <td className="p-3">{row.remark}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center p-4 text-gray-500">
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
              className="px-3 py-1 bg-blue-500 text-white rounded disabled:opacity-50 hover:bg-blue-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-blue-500 text-white rounded disabled:opacity-50 hover:bg-blue-600"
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