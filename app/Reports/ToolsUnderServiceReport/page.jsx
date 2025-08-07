"use client";
import { useState, useEffect, useContext } from "react";
import { FaFilePdf, FaFileExcel, FaSearch, FaCalendarAlt } from "react-icons/fa";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "../../context/UserContext";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ToolsUnderServiceReport() {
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

  // Function to fetch Tools Under Service Report data
  const fetchToolsUnderServiceReport = async () => {
    setLoading(true);
    try {
      console.log("Fetching Tools Under Service Report with params:", {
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

      const response = await Axioscall("GET", "ToolServiceReport", params);
      
      console.log("ToolServiceReport API Response:", response);
      console.log("ToolServiceReport API Data:", response.data);

      let resultData = [];
      if (response.data && Array.isArray(response.data)) {
        resultData = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        resultData = response.data.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data.data)) {
        resultData = response.data.data.data;
      } else if (response.data && response.data.data) {
        resultData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
      }

      console.log("Extracted resultData:", resultData);

      // Process the data to handle null values and map field names
      const processedData = resultData.map(item => {
        console.log("Processing item:", item);
        
        // Format the service date
        const formatDate = (dateString) => {
          if (!dateString) return "N/A";
          try {
            const date = new Date(dateString);
            return date.toLocaleString('en-IN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            });
          } catch (error) {
            return dateString;
          }
        };
        
        const nestedServiceItem = item.ServiceItems?.[0];
        return {
          itemId: item?.itemId || 0,
          itemName: item.itemName || "N/A",
          quantity: item?.itemQuantity || 0,
          ServiceDate: item.serviceDate ? convertToDisplayDate(item.serviceDate.split("T")[0]) : "N/A",
          slipNumber: item.slipNo || "N/A",
          remarks: item.remark || "N/A",
          branchName: item.branchName || "N/A",
        };
      });

      console.log("Processed Tools Under Service Data:", processedData);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Tools Under Service Report:", error);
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
    fetchToolsUnderServiceReport();
  }, [selectedBranchId]);

  // Filter by search term only (date filtering is handled by API)
  const filteredData = data.filter((row) => {
    // Text search filter
    const textMatch = Object.values(row).some((value) =>
      value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    return textMatch;
  });

  // Pagination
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
    doc.text("Tools Under Service Report", 14, 20);

    

    const tableColumn = [
      "SINO",
      "Item",
      "Quantity",
      "Service Entry Date",
      "Slip Number",
      "Remarks",
      "Branch",
    ];

    const tableRows = filteredData.map((row, index) => [
      index + 1,
      row.itemName,
      row.quantity,
      row.ServiceDate,
      row.slipNumber,
      row.remarks,
      row.branchName,
    ]);

    autoTableModule.default(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      styles: { fontSize: 8 },
    });

    doc.save("Tools_Under_Service_Report.pdf");
  } catch (err) {
    console.error("PDF export error:", err);
  }
};



  // Export to Excel
const exportToExcel = () => {
 const cleanedData = filteredData.map((row, index) => ({
  SINO: index + 1,
  "Item ID": row.itemId,
  Item: row.itemName,
  Quantity: row.quantity,
  "Service Entry Date": row.ServiceDate,
  "Slip Number": row.slipNumber,
  Remarks: row.remarks,
  Branch: row.branchName,
}));


  const worksheet = XLSX.utils.json_to_sheet(cleanedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Tools Under Service");
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "Tools_Under_Service_Report.xlsx");
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-indigo-600 mb-6 text-center">
          Tools Under Service Report
        </h1>

        {/* Search and Filter Section - All in one row */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            {/* Text Search */}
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
                    
                    // Convert DD-MM-YYYY to YYYY-MM-DD for API
                    if (value && value.length === 10 && value.includes('-')) {
                      const [day, month, year] = value.split('-');
                      if (day && month && year) {
                        const apiDate = `${year}-${month}-${day}`;
                        setFromDate(apiDate);
                      }
                    }
                  }}
                  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
                />
               
              </div>
              <span className="text-gray-500">to</span>
              <div className="relative">
                <input
                  type="date"
                  placeholder="DD-MM-YYYY"
                  value={toDateDisplay}
                  onChange={(e) => {
                    const value = e.target.value;
                    setToDateDisplay(value);
                    
                    // Convert DD-MM-YYYY to YYYY-MM-DD for API
                    if (value && value.length === 10 && value.includes('-')) {
                      const [day, month, year] = value.split('-');
                      if (day && month && year) {
                        const apiDate = `${year}-${month}-${day}`;
                        setToDate(apiDate);
                      }
                    }
                  }}
                  className="bg-white rounded px-2 py-1 outline-none text-gray-700 border w-34"
                />
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
                </div>
              </div>
              {/* Search Button */}
              <button
                onClick={() => {
                  setCurrentPage(1);
                  fetchToolsUnderServiceReport();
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
                  <th className="p-3">Item</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Service Entry Date</th>
                  <th className="p-3">Slip number</th>
                  <th className="p-3">Remarks</th>
                  <th className="p-3">Branch</th>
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
                      <td className="p-3">{row.itemName}</td>
                      <td className="p-3">{row.quantity}</td>
                      <td className="p-3">{row.ServiceDate}</td>
                      <td className="p-3">{row.slipNumber}</td>
                      <td className="p-3">{row.remarks}</td>
                      <td className="p-3">{row.branchName}</td>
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