"use client";
import React, { useEffect, useState, useContext } from "react";
import { FaEye, FaTrash, FaPrint } from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";
import { UserContext } from "@/app/context/UserContext";
import SlipPrinter from "./SlipPrinter";

const StockIssueList = ({ reloadTrigger, selectedBranchId }) => {
  const { user } = useContext(UserContext);
  const [stockIssues, setStockIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [issueToDelete, setIssueToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [localReload, setLocalReload] = useState(0);

  // For thermal print
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [issueToPrint, setIssueToPrint] = useState(null);

  useEffect(() => {
    const fetchStockIssueEntries = async () => {
      setLoading(true);
      try {
        const params = selectedBranchId ? { BranchID: selectedBranchId } : {};
        const res = await Axioscall("GET", "GetAllIssueEntryITems", params);

        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data;

        const filteredData = selectedBranchId
          ? data.filter(
              (entry) => String(entry.BranchID) === String(selectedBranchId)
            )
          : data;

        setStockIssues(filteredData);
      } catch (error) {
        console.error("❌ Error fetching GetAllIssueEntryITems:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStockIssueEntries();
  }, [reloadTrigger, localReload, selectedBranchId]);

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedIssues = Array.isArray(stockIssues)
    ? stockIssues.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : [];

  const handleView = (issue) => {
    setSelectedIssue(issue);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setSelectedIssue(null);
  };

  const handleDeleteClick = (issue) => {
    setIssueToDelete(issue);
    setDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setIssueToDelete(null);
  };

  const handleDeleteConfirm = async () => {
    if (!issueToDelete) return;
    setDeleting(true);
    try {
      await Axioscall("POST", "DeleteIssueEntry", {
        IssueEntryID: issueToDelete.ID,
      });
      setDeleteDialogOpen(false);
      setIssueToDelete(null);
      setLocalReload((prev) => prev + 1); // Refresh list
    } catch (error) {
      console.error("Error deleting issue entry:", error);
    } finally {
      setDeleting(false);
    }
  };

  // Thermal print handler
  const handleThermalPrint = (issue) => {
    setIssueToPrint(issue);
    setShowPrintModal(true);
  };

  const handleClosePrintModal = () => {
    setShowPrintModal(false);
    setIssueToPrint(null);
  };

  return (
    <div className="mt-2">
      <span className="font-semibold">Stock Issue</span>
      {loading ? (
        <div className="flex justify-center items-center min-h-[120px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th className="p-2 text-left">
                    <b>S.No</b>
                  </th>
                  <th className="p-2 text-left">
                    <b>Number</b>
                  </th>
                  <th className="p-2 text-left">
                    <b>Remarks</b>
                  </th>
                  <th className="p-2 text-right">
                    <b>Action</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedIssues.length > 0 ? (
                  paginatedIssues.map((issue, idx) => (
                    <tr
                      key={issue.ID || idx}
                      className="hover:bg-gray-50 border-b border-gray-200"
                    >
                      <td className="p-2">{page * rowsPerPage + idx + 1}</td>
                      <td className="p-2">{issue.NumberFormat}</td>
                      <td className="p-2">{issue.Remarks}</td>
                      <td className="p-2 text-right space-x-2">
                        <button
                          onClick={() => handleView(issue)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(issue)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <FaTrash />
                        </button>
                        <button
                          onClick={() => handleThermalPrint(issue)}
                          className="text-green-600 hover:text-green-800 p-1"
                        >
                          <FaPrint />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-gray-500">
                      No stock issues found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 px-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={handleChangeRowsPerPage}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">
                {page * rowsPerPage + 1}-
                {Math.min(
                  (page + 1) * rowsPerPage,
                  Array.isArray(stockIssues) ? stockIssues.length : 0
                )}{" "}
                of {Array.isArray(stockIssues) ? stockIssues.length : 0}
              </span>
              <div className="flex space-x-1">
                <button
                  onClick={() => handleChangePage(null, page - 1)}
                  disabled={page === 0}
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => handleChangePage(null, page + 1)}
                  disabled={
                    (page + 1) * rowsPerPage >=
                    (Array.isArray(stockIssues) ? stockIssues.length : 0)
                  }
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* View Modal */}
      {openModal && selectedIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4 text-white text-center">
              <h2 className="text-xl font-bold">Issued Items</h2>
              {selectedIssue.UserName && <p>User: {selectedIssue.UserName}</p>}
              {selectedIssue.IssueDate && (
                <p>
                  Date: {new Date(selectedIssue.IssueDate).toLocaleString()}
                </p>
              )}
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {Array.isArray(selectedIssue.IssuedItems) &&
              selectedIssue.IssuedItems.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-2 text-left">S.No</th>
                      <th className="p-2 text-left">Contractor Employee</th>
                      <th className="p-2 text-left">Item Type</th>
                      <th className="p-2 text-left">Item Name</th>
                      <th className="p-2 text-left">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedIssue.IssuedItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-200">
                        <td className="p-2">{idx + 1}</td>
                        <td className="p-2">
                          {selectedIssue.ContractorEmployee}
                        </td>
                        <td className="p-2">{item.ItemTypeName || "-"}</td>
                        <td className="p-2">{item.asItemName || "-"}</td>
                        <td className="p-2">{item.Quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No items found.
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 backdrop-blur bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Delete Stock Issue</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this stock issue?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                disabled={deleting}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded flex items-center"
              >
                {deleting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thermal Print Modal */}
      {showPrintModal && issueToPrint && (
        <SlipPrinter 
          issueData={issueToPrint} 
          onClose={handleClosePrintModal}
          currentUser={user}
          slipType="Tool Issue Slip"
          companyName="Wonderla Holiday Limited"
          selectedBranch={selectedBranchId}
        />
      )}
    </div>
  );
};

export default StockIssueList;
