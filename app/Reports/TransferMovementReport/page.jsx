"use client";
import { useState, useEffect, useContext } from "react";
import {
  FaFilePdf,
  FaFileExcel,
  FaSearch,
  FaCalendarAlt,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "../../context/UserContext";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function TransferMovementReport() {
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
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState(defaultFromDate);
  const [toDate, setToDate] = useState(defaultToDate);
  const [fromDateDisplay, setFromDateDisplay] = useState(formatDateForDisplay(oneMonthAgo));
  const [toDateDisplay, setToDateDisplay] = useState(formatDateForDisplay(today));
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchTransferMovementReport();
  }, [selectedBranchId]);

  const fetchTransferMovementReport = async () => {
    setLoading(true);
    try {
      console.log("Fetching Transfer Movement Report with params:", {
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

      const response = await Axioscall("GET", "TransferMovementReport", params);

      console.log("TransferMovementReport API Response:", response);
      console.log("TransferMovementReport API Data:", response.data);

      let resultData = [];
      if (Array.isArray(response.data)) {
        resultData = response.data;
      } else if (Array.isArray(response.data?.data)) {
        resultData = response.data.data;
      } else if (Array.isArray(response.data?.data?.data)) {
        resultData = response.data.data.data;
      } else if (response.data?.data) {
        resultData = [response.data.data];
      }

      console.log("Extracted resultData:", resultData);

      const processedData = resultData.map((item) => {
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
          } catch {
            return dateString;
          }
        };

        return {
          NumberFormat: item.NumberFormat || "",
          itemName: item.itemName || "",
          fromLocation: item.fromLocation || "",
          toLocation: item.toLocation || "",
          itemQuantity: item.itemQunantity || 0,
          remarks: item.remarks || "",
          numberFormat: item.NumberFormat || "",
          transferBy: item.transferby || "",
          transferDate: item.transferDate ? convertToDisplayDate(item.transferDate.split("T")[0]) : "",
          storeType: item.storeType || "",
          branchName: item.branchName || "",
        };
      });

      console.log("Processed Transfer Movement Data:", processedData);
      setData(processedData);
    } catch (error) {
      console.error("Error fetching Transfer Movement Report:", error);
      console.error("Error details:", error.response?.data || error.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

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

  const clearFilters = () => {
    setSearchTerm("");
    setFromDate(defaultFromDate);
    setToDate(defaultToDate);
    setFromDateDisplay(formatDateForDisplay(oneMonthAgo));
    setToDateDisplay(formatDateForDisplay(today));
    setCurrentPage(1);
    fetchTransferMovementReport();
  };

 const exportToPDF = async () => {
  if (typeof window === "undefined") return;

  const jsPDF = (await import("jspdf")).default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Transfer Movement Report", 14, 20);

  // Add header info (date range, user, branch)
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

    const userInfo = `User: ${user?.Name || user?.UserName || ''}`;
    const branchInfo = `Branch: ${selectedBranchObj?.name || ''}`;
    const rightText = `${userInfo} | ${branchInfo}`;
    const pageWidth = doc.internal.pageSize.width;
    const rightMargin = 14;
    const textWidth = doc.getTextWidth(rightText);
    const rightX = pageWidth - rightMargin - textWidth;

    doc.text(rightText, rightX, 30);
  }

  const tableColumn = [
    "SI No",
    "Transfer No",
    "Item",
    "From Location",
    "To Location",
    "Quantity",
    "Transfer Date",
    "Transfer By",
    "Remarks",
  ];

  const tableRows = filteredData.map((row, index) => [
    index + 1,
    row.numberFormat,
    row.itemName,
    row.fromLocation,
    row.toLocation,
    row.itemQuantity,
    row.transferDate,
    row.transferBy,
    row.remarks,
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: fromDate || toDate ? 40 : 30,
    styles: { fontSize: 8 },
  });

  doc.save("Transfer_Movement_Report.pdf");
};


const exportToExcel = () => {
  const excelData = filteredData.map((row, index) => ({
    "SI No": index + 1,
    "Transfer No": row.numberFormat,
    "Item": row.itemName,
    "From Location": row.fromLocation,
    "To Location": row.toLocation,
    "Quantity": row.itemQuantity,
    "Transfer Date": row.transferDate,
    "Transfer By": row.transferBy,
    "Remarks": row.remarks,
    "Store Type": row.storeType,
    "Branch": row.branchName,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transfer Movement");
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "Transfer_Movement_Report.xlsx");
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-indigo-600 mb-6 text-center">
          Transfer Movement Report
        </h1>

        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-4 bg-gray-100 rounded-lg p-4 shadow-inner">
            <div className="flex items-center flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search..."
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
{/* From Date */}
<input
  type="date"
  value={fromDate}
  onChange={(e) => {
    const value = e.target.value;
    setFromDate(value);
    setFromDateDisplay(convertToDisplayDate(value));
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

            <button
              onClick={() => {
                setCurrentPage(1);
                fetchTransferMovementReport();
              }}
              className="px-3 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600 text-sm flex items-center gap-1"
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
                <th className="p-3">Transfer No</th>
                <th className="p-3">Item</th>
                <th className="p-3">From Location</th>
                <th className="p-3">To Location</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Transfer Date</th>
                <th className="p-3">Store Type</th>
                <th className="p-3">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-indigo-50 transition"
                  >
                    <td className="p-3">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-3 font-semibold text-blue-600">
                      {row.NumberFormat}
                    </td>
                    <td className="p-3">{row.itemName}</td>
                    <td className="p-3">{row.fromLocation}</td>
                    <td className="p-3">{row.toLocation}</td>
                    <td className="p-3 font-semibold text-green-600">
                      {row.itemQuantity}
                    </td>
                    <td className="p-3">{row.transferDate}</td>
                    <td className="p-3">{row.storeType}</td>
                    <td className="p-3">{row.remarks}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center p-4 text-gray-500">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          )}
        </div>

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