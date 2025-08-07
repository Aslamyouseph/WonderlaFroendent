"use client";
import { useContext, useEffect, useState } from "react";
import {
  FaFilePdf,
  FaFileExcel,
  FaSearch,
  FaCalendarAlt,
} from "react-icons/fa";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { UserContext } from "@/app/context/UserContext";
import Axioscall from "@/app/Service/Axioscall";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ServiceHistoryReport() {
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
    fetchData(); // reset fetch
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      console.log("Fetching Service History Report with params:", {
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

      const response = await Axioscall(
        "GET",
        "GetServiceHistoryReport",
        params
      );

      console.log("ServiceHistoryReport API Response:", response);
      console.log("ServiceHistoryReport API Data:", response.data);

      let resultData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data?.data?.data)
        ? response.data.data.data
        : [];

      console.log("Extracted resultData:", resultData);

      const processed = resultData.map((item) => ({
        ItemName: item.ItemName || "",
        IssueDate: item.IssueDate || "",
        ReturnDate: item.ReturnDate ?  convertToDisplayDate(item.ReturnDate.split("T")[0]) : "",
        IssuedQuantity: item.IssuedQuantity || "",
        ReturnQuantity: item.ReturnQuantity || "",
        DurationInServiceDays: `${item.DurationInServiceDays || 0} days`,
        BranchName: item.BranchName || "",
        SlipNo: item.SlipNo || "",
        Remarks: item.Remarks || "",
      }));

      console.log("Processed Service History Data:", processed);
      setData(processed);
    } catch (error) {
      console.error("Error fetching Service History Report:", error);
      console.error("Error details:", error.response?.data || error.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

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
  doc.text("Service History Report", 14, 20);

  // Add date range info and user/branch info
  if (fromDate || toDate) {
    doc.setFontSize(10);

    // Date range on the left
    let dateRangeText = "Date Range: ";
    if (fromDate && toDate) {
      dateRangeText += `${convertToDisplayDate(fromDate)} to ${convertToDisplayDate(toDate)}`;
    } else if (fromDate) {
      dateRangeText += `From ${convertToDisplayDate(fromDate)}`;
    } else if (toDate) {
      dateRangeText += `Until ${convertToDisplayDate(toDate)}`;
    }
    doc.text(dateRangeText, 14, 30);

    // User and branch info on the right
    const userInfo = `User: ${user?.Name || user?.UserName || ''}`;
    const branchInfo = `Branch: ${selectedBranchObj?.name || ''}`;
    const rightText = `${userInfo} | ${branchInfo}`;

    const pageWidth = doc.internal.pageSize.width;
    const rightMargin = 14;
    const textWidth = doc.getTextWidth(rightText);
    const rightX = pageWidth - rightMargin - textWidth;

    doc.text(rightText, rightX, 30);
  }

  // Add Sl. No. to headers
  const tableColumn = [
    "Sl. No.",
    "Item Name",
    "Issued Date",
    "Returned Date",
    "Issued Qty",
    "Returned Qty",
    "Duration",
    "Branch",
    "Slip No",
    "Remarks",
  ];

  // Add Sl. No. to each row
  const tableRows = filteredData.map((row, index) => [
    index + 1,
    row.ItemName,
    new Date(row.IssueDate).toLocaleDateString("en-GB").replaceAll("/", "-"),
row.ReturnDate !== "N/A"
  ? new Date(row.ReturnDate).toLocaleDateString("en-GB").replaceAll("/", "-")
  : "N/A",
    row.IssuedQuantity,
    row.ReturnQuantity,
    row.DurationInServiceDays,
    row.BranchName,
    row.SlipNo,
    row.Remarks,
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: fromDate || toDate ? 40 : 30,
    styles: { fontSize: 8 },
  });

  doc.save("Service_History_Report.pdf");
};


const exportToExcel = () => {
  // Add Sl. No. manually to each row
  const exportDataWithSlNo = filteredData.map((row, index) => ({
    "Sl. No.": index + 1,
    "Item Name": row.ItemName,
    "Issued Date": new Date(row.IssueDate).toLocaleDateString("en-GB").replaceAll("/", "-"),
    "Return Date": row.ReturnDate,
    "Issued Qty": row.IssuedQuantity,
    "Returned Qty": row.ReturnQuantity,
    "Duration": row.DurationInServiceDays,
    "Branch": row.BranchName,
    "Slip No": row.SlipNo,
    "Remarks": row.Remarks,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportDataWithSlNo);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Service History");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const dataBlob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(dataBlob, "Service_History_Report.xlsx");
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-teal-600 mb-6 text-center">
          Service History Report
        </h1>

        {/* Search + Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-4 bg-gray-100 p-4 rounded-lg shadow-inner">
          <div className="flex items-center flex-1 min-w-[200px]">
            <FaSearch className="text-gray-500 mr-3" />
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
            
            </div>
            <span className="text-gray-500">to</span>
            <div className="relative">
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

        {/* Table */}
        <div className="overflow-x-auto max-h-[400px] border rounded-lg">
          <table className="w-full table-auto border-collapse">
            <thead className="sticky top-0 bg-teal-100 text-gray-700">
              <tr>
                <th className="p-3">SINO</th>
                <th className="p-3">Item Name</th>
                <th className="p-3">Issued Date</th>
                <th className="p-3">Return Date</th>
                <th className="p-3">Issued Quantity</th>
                <th className="p-3">Returned Quantity</th>
                <th className="p-3">Duration In service</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Slip number</th>
                <th className="p-3">Remarks</th>

              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-teal-50 transition"
                  >
                    <td className="p-3">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-3">{row.ItemName}</td>
<td className="p-3">
  {row.IssueDate
    ? new Date(row.IssueDate).toLocaleDateString("en-GB").replaceAll("/", "-")
    : " "}
</td> 
   
<td className="p-3">
  {row.ReturnDate
    ? new Date(row.ReturnDate).toLocaleDateString("en-GB").replaceAll("/", "-")
    : " "}
</td>

                    <td className="p-3">{row.IssuedQuantity ?? " "}</td>
                    <td className="p-3">{row.ReturnQuantity ?? " "}</td>
                    <td className="p-3">{row.DurationInServiceDays ?? " "}</td>
                    <td className="p-3">{row.BranchName ?? " "}</td>
                    <td className="p-3">{row.SlipNo ?? " "}</td>
                    <td className="p-3">{row.Remarks ?? " "}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="text-center p-4 text-gray-500">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
              className="px-3 py-1 bg-teal-500 text-white rounded disabled:opacity-50 hover:bg-teal-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-teal-500 text-white rounded disabled:opacity-50 hover:bg-teal-600"
            >
              Next
            </button>
          </div>
        </div>

        {/* Export */}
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