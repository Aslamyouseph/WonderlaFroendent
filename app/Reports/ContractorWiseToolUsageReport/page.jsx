"use client";
import { useState, useEffect, useContext } from "react";
import { FaFilePdf, FaFileExcel, FaSearch, FaCalendarAlt } from "react-icons/fa";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "../../context/UserContext";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ContractorToolUsageReport() {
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

  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState(defaultFromDate);
  const [toDate, setToDate] = useState(defaultToDate);
const [fromDateDisplay, setFromDateDisplay] = useState(defaultFromDate); // use YYYY-MM-DD
const [toDateDisplay, setToDateDisplay] = useState(defaultToDate);       // use YYYY-MM-DD
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  const { branches, selectedBranch, user } = useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;

  // Function to fetch Contractor Tool Usage Report data
  const fetchContractorToolUsageReport = async () => {
    setLoading(true);
    try {
      console.log("Fetching ContractorToolUsageReport with params:", {
        FromDate: fromDate,
        ToDate: toDate,
        BranchId: selectedBranchId
      });

      // Build query parameters
      const params = {
        FromDate: fromDate,
        ToDate: toDate
      };
      
      if (selectedBranchId && selectedBranchId > 0) {
        params.BranchId = selectedBranchId;
      }

      console.log("Final API params:", params);

      const response = await Axioscall("GET", "ContractorToolUsageReport", params);
      
      console.log("ContractorToolUsageReport API Response:", response);
      console.log("ContractorToolUsageReport API Data:", response.data);

      let resultData = [];
      console.log("Raw response.data:", response.data);
      console.log("response.data.data:", response.data?.data);
      console.log("response.data.data.Result:", response.data?.data?.Result);
      
      // Handle the nested structure: {data: {data: {Result: [...]}}}
      if (response?.data?.data?.data?.Result && Array.isArray(response.data.data.data.Result)) {
        resultData = response.data.data.data.Result;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        resultData = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        resultData = response.data;
      } else {
        resultData = [];
      }
      
      console.log("Extracted resultData:", resultData);

      // Process the data to handle null values and map field names
      const processedData = [];
      
      console.log("Processing contractors from resultData:", resultData);
      
      // resultData is already the contractors array from the nested structure
      resultData.forEach(contractor => {
        console.log("Processing contractor:", contractor);
        
        // Process each item for this contractor
        const items = contractor.Items || [];
        console.log("Items for contractor:", items);
        
        items.forEach(item => {
          console.log("Processing item:", item);
          
          processedData.push({
            contractorId: contractor.ContractorId || 0,
            contractorName: contractor.ContractorName || "N/A",
            branchId: contractor.BranchId || 0,
            branchName: contractor.BranchName || "N/A",
            itemId: item.ItemId || 0,
            itemName: item.ItemName || "N/A",
            totalIssued: item.TotalIssued || 0,
            totalReturned: item.TotalReturned || 0,
            pendingReturn: item.PendingReturn || 0
          });
        });
      });

      console.log("Processed Contractor Tool Usage Data:", processedData);
      console.log("Raw API Response:", response.data);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Contractor Tool Usage Report:", error);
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
    fetchContractorToolUsageReport();
  }, [selectedBranchId]);

  // Filter by search term only (date filtering is handled by API)
  const filteredData = data.filter((row) => {
    // Text search filter
    const textMatch = Object.values(row).some((value) =>
      value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    return textMatch;
  });
  
  console.log("Data state length:", data.length);
  console.log("Filtered data length:", filteredData.length);
  console.log("Search term:", searchTerm);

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
  if (typeof window === "undefined") return;

  const jsPDF = (await import("jspdf")).default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Contractor-Wise Tool Usage Report", 14, 20);

  // Add date range info and user/branch info
  if (fromDate || toDate) {
    doc.setFontSize(10);

    let dateRangeText = "Date Range: ";
    if (fromDate && toDate) {
      dateRangeText += `${convertToDisplayDate(fromDate)} to ${convertToDisplayDate(toDate)}`;
    } else if (fromDate) {
      dateRangeText += `From ${convertToDisplayDate(fromDate)}`;
    } else if (toDate) {
      dateRangeText += `Until ${convertToDisplayDate(toDate)}`;
    }
    doc.text(dateRangeText, 14, 30);

    const userInfo = `User: ${user?.Name || user?.UserName || 'N/A'}`;
    const branchInfo = `Branch: ${selectedBranchObj?.name || 'N/A'}`;
    const rightText = `${userInfo} | ${branchInfo}`;

    const pageWidth = doc.internal.pageSize.width;
    const rightMargin = 14;
    const textWidth = doc.getTextWidth(rightText);
    const rightX = pageWidth - rightMargin - textWidth;

    doc.text(rightText, rightX, 30);
  }

  // Define table columns
  const tableColumn = [
    "Sl. No",
    "Contractor Name",
    "Branch",
    "Item Name",
    "Total Issued",
    "Total Returned",
    "Pending Return"
  ];

  // Define table rows
  const tableRows = filteredData.map((row, index) => [
    index + 1,
    row.contractorName,
    row.branchName,
    row.itemName,
    row.totalIssued,
    row.totalReturned,
    row.pendingReturn
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 8 },
    headStyles: {
      fillColor: [63, 81, 181],
      textColor: 255,
      halign: "center",
    },
    columnStyles: {
      0: { halign: 'center' }, // Serial number
      4: { halign: 'right' },  // Total Issued
      5: { halign: 'right' },  // Total Returned
      6: { halign: 'right' },  // Pending Return
    },
  });

  doc.save("Contractor_Tool_Usage_Report.pdf");
};

  // Export to Excel
 const exportToExcel = () => {
  const excelData = filteredData.map((row, index) => ({
    "Sl. No": index + 1,
    "Contractor Name": row.contractorName,
    "Branch": row.branchName,
    "Item Name": row.itemName,
    "Total Issued": row.totalIssued,
    "Total Returned": row.totalReturned,
    "Pending Return": row.pendingReturn
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Contractor Tool Usage");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });

  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "Contractor_Tool_Usage_Report.xlsx");
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-indigo-700 mb-6 text-center">
          Contractor-Wise Tool Usage Report
        </h1>

        {/* Search and Filter Section - All in one row */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            {/* Text Search */}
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

            {/* Date Range Filters */}
            <div className="flex items-center gap-2">
              {/* <FaCalendarAlt className="text-gray-500" /> */}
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
                  {/* <FaCalendarAlt className="text-gray-400 text-xs" /> */}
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
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  {/* <FaCalendarAlt className="text-gray-400 text-xs" /> */}
                </div>
              </div>
              {/* Search Button */}
              <button
                onClick={() => {
                  setCurrentPage(1);
                  fetchContractorToolUsageReport();
                }}
                className="px-4 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition text-sm flex items-center gap-1"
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
              <thead className="sticky top-0 bg-indigo-100 text-gray-700">
                <tr className="text-left">
                  <th className="p-3">SINO</th>
                  <th className="p-3">Contractor Name</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Item Name</th>
                  <th className="p-3">Total Issued</th>
                  <th className="p-3">Total Returned</th>
                  <th className="p-3">Pending Return</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((row, index) => (
                    <tr
                      key={index}
                      className="border-b hover:bg-indigo-50 transition"
                    >
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">{row.contractorName}</td>
                      <td className="p-3">{row.branchName}</td>
                      <td className="p-3 text-blue-700">{row.itemName}</td>
                      <td className="p-3 text-green-600">{row.totalIssued}</td>
                      <td className="p-3">{row.totalReturned}</td>
                      <td className="p-3">{row.pendingReturn}</td>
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
              className="px-3 py-1 bg-indigo-500 text-white rounded disabled:opacity-50 hover:bg-indigo-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-indigo-500 text-white rounded disabled:opacity-50 hover:bg-indigo-600"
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