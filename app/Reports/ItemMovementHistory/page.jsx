"use client";
import { useState, useEffect, useContext } from "react";
import { FaFilePdf, FaFileExcel, FaSearch, FaCalendarAlt } from "react-icons/fa";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "../../context/UserContext";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ItemMovementHistory() {
  const { branches, selectedBranch, user } = useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;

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
  // Remove date states
  // const [fromDate, setFromDate] = useState(defaultFromDate);
  // const [toDate, setToDate] = useState(defaultToDate);
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;
  // Remove fromDateDisplay, toDateDisplay
  // const [fromDateDisplay, setFromDateDisplay] = useState(defaultFromDate);
  // const [toDateDisplay, setToDateDisplay] = useState(defaultToDate);

  // Function to fetch item movement history data
  const fetchItemMovementHistory = async () => {
    setLoading(true);
    try {
      console.log("Fetching Item Movement History with params:", {
        BranchID: selectedBranchId
      });

      // Build query parameters - only BranchID
      const params = {};
      
      if (selectedBranchId && selectedBranchId > 0) {
        params.BranchID = selectedBranchId;
      }

      console.log("Final API params:", params);

      const response = await Axioscall("GET", "GetItemMovementstoryRepert", params);
      
      console.log("GetItemMovementstoryRepert API Response:", response);
      console.log("GetItemMovementstoryRepert API Data:", response.data);

      let resultData = [];
      console.log("Raw response.data:", response.data);
      console.log("response.data type:", typeof response.data);
      console.log("Is response.data array:", Array.isArray(response.data));
      
      if (response.data && Array.isArray(response.data)) {
        resultData = response.data;
        console.log("Using response.data directly");
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        resultData = response.data.data;
        console.log("Using response.data.data");
      } else if (response.data && response.data.data && response.data.data.data && Array.isArray(response.data.data.data)) {
        resultData = response.data.data.data;
        console.log("Using response.data.data.data");
      } else {
        resultData = [];
        console.log("No valid data structure found");
      }
      
      console.log("Extracted resultData:", resultData);
      console.log("ResultData length:", resultData.length);

      // Process the data to handle null values and map field names
      const processedData = resultData.map(item => {
        console.log("Processing item:", item);
        
        return {
          itemId: item.itemId || item.ItemID || 0,
          itemName: item.itemName || item.ItemName || "N/A",
          toLocation: item.toLocation || item.ToLocation || "N/A",
          locationName: item.locationName || item.LocationName || "N/A",
          totalQuantityInLocation: item.totalQuantityInLocation || item.TotalQuantityInLocation || 0,
          numberOfTransfers: item.numberOfTransfers || item.NumberOfTransfers || 0,
          lastTransferDate: item.lastTransferDate || item.LastTransferDate || "N/A",
          firstTransferDate: item.firstTransferDate || item.FirstTransferDate || "N/A",
          currentStock : item.CurrentStock || "N/A"
        };
      });

      console.log("Processed Item Movement History Data:", processedData);
      console.log("Setting data with length:", processedData.length);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Item Movement History:", error);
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
    fetchItemMovementHistory();
  }, [selectedBranchId]);

  // Get unique location names for dynamic columns
  const uniqueLocationNames = [...new Set(data.map(row => row.locationName))].filter(name => name !== "N/A");
  
  // Remove date filtering from search
  const filteredData = data.filter((row) => {
    // Text search filter
    const textMatch = Object.values(row).some((value) =>
      value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );
    return textMatch;
  });

  // Group data by item to create rows with location columns
  const groupedData = filteredData.reduce((acc, row) => {
    const itemKey = `${row.itemId}-${row.itemName}`;
    
    if (!acc[itemKey]) {
      acc[itemKey] = {
        itemName: row.itemName,
        currentStock:row.currentStock,
        locations: {},
      };
    }
    
    acc[itemKey].locations[row.locationName] = row.totalQuantityInLocation;
    acc[itemKey].totalTransfers += row.numberOfTransfers;
    
    // Keep the earliest first transfer date and latest last transfer date
    if (new Date(row.firstTransferDate) < new Date(acc[itemKey].firstTransferDate)) {
      acc[itemKey].firstTransferDate = row.firstTransferDate;
    }
    if (new Date(row.lastTransferDate) > new Date(acc[itemKey].lastTransferDate)) {
      acc[itemKey].lastTransferDate = row.lastTransferDate;
    }
    
    return acc;
  }, {});

  // Convert grouped data to array
  const processedData = Object.values(groupedData);
  
  console.log("Data state length:", data.length);
  console.log("Filtered data length:", filteredData.length);
  console.log("Processed data length:", processedData.length);
  console.log("Unique location names:", uniqueLocationNames);
  console.log("Search term:", searchTerm);

  // Pagination logic
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(processedData.length / itemsPerPage);

  // Remove date reset from clearFilters
  const clearFilters = () => {
    setSearchTerm("");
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
    doc.text("Item Movement History Report", 14, 20);

    // Add current date in DD-Month-YYYY format
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();
    const formattedDate = `${day}-${month}-${year}`;
    doc.setFontSize(10);
    doc.text(`Date: ${formattedDate}`, 14, 30);

    // Add user and branch info
    const userInfo = `User: ${user?.Name || user?.UserName || 'N/A'}`;
    const branchInfo = `Branch: ${selectedBranchObj?.name || 'N/A'}`;
    const rightText = `${userInfo} | ${branchInfo}`;
    const pageWidth = doc.internal.pageSize.width;
    const rightMargin = 14;
    const textWidth = doc.getTextWidth(rightText);
    const rightX = pageWidth - rightMargin - textWidth;

    doc.text(rightText, rightX, 30);

    const tableColumn = [
      "S.No",
      "Item Name",
      "Current Stock",
      ...uniqueLocationNames.map(name => `${name}`),
    ];

    const tableRows = processedData.map((row, index) => [
      index + 1,
      row.itemName,
      row.currentStock,
      ...uniqueLocationNames.map(locationName => row.locations[locationName] || 0),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 8 },
    });

    doc.save("Item_Movement_History_Report.pdf");
  };

  // Export to Excel
  const exportToExcel = () => {
    const excelData = processedData.map((row, index) => {
      const excelRow = {
        "S.No": index + 1,
        "Item Name": row.itemName,
        "Current Stock": row.currentStock
      };
      
      // Add dynamic location columns
      uniqueLocationNames.forEach(locationName => {
        excelRow[` ${locationName}`] = row.locations[locationName] || 0;
      });
      
      // Add remaining columns
      return excelRow;
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Item Movement History");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Item_Movement_History_Report.xlsx");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-blue-700 mb-6 text-center">
          Item Movement History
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
            {/* Remove date range filters and search button */}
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
                  <th className="p-3">Item Name</th>
                  <th className="p-3">Current Stock</th>
                  {uniqueLocationNames.map((locationName, index) => (
                    <th key={index} className="p-3 text-center">
                       {locationName} 
                    </th>
                  ))}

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
                      <td className="p-3">{row.itemName}</td>
                      <td className="p-3">{row.currentStock}</td>
                      {uniqueLocationNames.map((locationName, locIndex) => (
                        <td key={locIndex} className="p-3 text-center text-green-600 font-bold">
                          {row.locations[locationName] || 0}
                        </td>
                      ))}

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3 + uniqueLocationNames.length + 3} className="text-center p-4 text-gray-500">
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
            Page {currentPage} of {totalPages} ({processedData.length} records)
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
