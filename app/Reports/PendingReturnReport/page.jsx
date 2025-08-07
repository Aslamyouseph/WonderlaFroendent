"use client";
import { useState } from "react";
import { FaFilePdf, FaFileExcel, FaSearch } from "react-icons/fa";

export default function PendingReturnReport() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Sample data
  const data = [
    {
      contractor: "ABC Contractors",
      item: "Hammer Drill",
      branch: "Branch A",
      issuedDate: "2025-07-10",
      dueDate: "2025-07-15",
      quantityPending: 5,
      overdueDays: 7,
    },
    {
      contractor: "XYZ Builders",
      item: "Wrench Set",
      branch: "Branch B",
      issuedDate: "2025-07-12",
      dueDate: "2025-07-20",
      quantityPending: 3,
      overdueDays: 2,
    },
    {
      contractor: "TechFix Ltd",
      item: "Screwdriver Kit",
      branch: "Branch A",
      issuedDate: "2025-07-05",
      dueDate: "2025-07-12",
      quantityPending: 8,
      overdueDays: 10,
    },
  ];

  // Filter across all fields
  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      val.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Pagination logic
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const exportToPDF = () => alert("Export to PDF feature coming soon!");
  const exportToExcel = () => alert("Export to Excel feature coming soon!");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-20">
      <div className="max-w-10xl mx-auto bg-white shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-orange-600 mb-6 text-center">
          Pending Return Report
        </h1>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 shadow-inner">
            <FaSearch className="text-gray-500 mr-3" />
            <input
              type="text"
              placeholder="Search by contractor, item, branch, dates, overdue days..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="flex-grow bg-transparent outline-none text-gray-700"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[400px] border rounded-lg">
          <table className="w-full table-auto border-collapse">
            <thead className="sticky top-0 bg-orange-100 text-gray-700">
              <tr className="text-left">
                <th className="p-3">SINO</th>
                <th className="p-3">Contractor</th>
                <th className="p-3">Item</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Issued Date</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Quantity Pending</th>
                <th className="p-3">Overdue Days</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-orange-50 transition"
                  >
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3">{row.contractor}</td>
                    <td className="p-3">{row.item}</td>
                    <td className="p-3">{row.branch}</td>
                    <td className="p-3">{row.issuedDate}</td>
                    <td className="p-3">{row.dueDate}</td>
                    <td className="p-3 text-orange-700">
                      {row.quantityPending}
                    </td>
                    <td
                      className={`p-3 ${
                        row.overdueDays > 7
                          ? "text-red-600 font-bold"
                          : "text-gray-700"
                      }`}
                    >
                      {row.overdueDays}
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
              className="px-3 py-1 bg-orange-500 text-white rounded disabled:opacity-50 hover:bg-orange-600"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-3 py-1 bg-orange-500 text-white rounded disabled:opacity-50 hover:bg-orange-600"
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
