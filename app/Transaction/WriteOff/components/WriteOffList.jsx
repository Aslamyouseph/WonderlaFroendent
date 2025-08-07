"use client";
import React, { useEffect, useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";


const WriteOffList = ({ reloadTrigger, selectedBranchId }) => {
  const [writeOff, setWriteOff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedWriteOff, setSelectedWriteOff] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [writeOffToDelete, setWriteOffToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [localReload, setLocalReload] = useState(0);


  
  
  

  useEffect(() => {
    const fetchWriteOff = async () => {
      setLoading(true);
      try {
            // Pass BranchID as a query parameter if available
      const params = selectedBranchId ? { BranchID: selectedBranchId } : {};
        const res = await Axioscall("GET",`GetWriteOffEntry`, params );
        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data;
        const filteredData = selectedBranchId
          ? data.filter(
              (entry) => String(entry.BranchID) === String(selectedBranchId)
            )
          : data;
        setWriteOff(filteredData);
        console.log("✅ API Response from GetWriteOffEntry:", res.data);
      } catch (error) {
        console.error("❌ Error fetching GetWriteOffEntry:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWriteOff();
  }, [reloadTrigger, localReload]);

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Paginated data
  const paginatedEntries = Array.isArray(writeOff)
    ? writeOff.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : [];

  const handleView = (entry) => {
    setSelectedWriteOff(entry);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setSelectedWriteOff(null);
  };

  const handleDeleteClick = (entry) => {
    setWriteOffToDelete(entry);
    setDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setWriteOffToDelete(null);
  };

  const handleDeleteConfirm = async () => {
    if (!writeOffToDelete || !writeOffToDelete.ID) {
      alert("Invalid entry selected for deletion.");
      setDeleting(false);
      return;
    }
    setDeleting(true);
    try {
      await Axioscall("POST", `DeleteWriteOffEntry`, {
        WriteOffID: writeOffToDelete.ID,
      });
      setDeleteDialogOpen(false);
      setWriteOffToDelete(null);
      setLocalReload((prev) => prev + 1); // Trigger reload
    } catch (error) {
      console.error("Error deleting write-off entry:", error);
      // Optionally show an error message
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mt-2">
      <span className="font-semibold">Write-Off Entries</span>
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
                    <b>Remark</b>
                  </th>
                  {/* <th className="p-2 text-left">
                    <b>Systime</b>
                  </th> */}
                  <th className="p-2 text-right">
                    <b>Action</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedEntries.length > 0 ? (
                  paginatedEntries.map((entry, idx) => (
                    <tr
                      key={entry.ID || idx}
                      className="hover:bg-gray-50 border-b border-gray-200"
                    >
                      <td className="p-2">{page * rowsPerPage + idx + 1}</td>
                      <td className="p-2">{entry.NumberFormat}</td>
                      <td className="p-2">{entry.Remarks}</td>
                      {/* <td className="p-2">
                        {entry.Systime
                          ? new Date(entry.Systime).toLocaleString()
                          : ""}
                      </td> */}
                      <td className="p-2 text-right">
                        <button
                          onClick={() => handleView(entry)}
                          className="text-blue-600 hover:text-blue-800 p-1 mr-2 cursor-pointer"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(entry)}
                          className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-gray-500">
                      No write-off entries found.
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
                  Array.isArray(writeOff) ? writeOff.length : 0
                )}{" "}
                of {Array.isArray(writeOff) ? writeOff.length : 0}
              </span>
              <div className="flex space-x-1">
                <button
                  onClick={() => handleChangePage(null, page - 1)}
                  disabled={page === 0}
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => handleChangePage(null, page + 1)}
                  disabled={
                    (page + 1) * rowsPerPage >=
                    (Array.isArray(writeOff) ? writeOff.length : 0)
                  }
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      {/* Modal for Write-Off Items */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4">
              <h2 className="text-xl font-bold text-white text-center w-full">
                Write-Off Items
              </h2>
              {(selectedWriteOff?.UserName || selectedWriteOff?.Systime) && (
                <div className="text-sm text-white mt-2 flex flex-col items-center">
                  {selectedWriteOff?.UserName && (
                    <span>
                      <b>User Name:</b> {selectedWriteOff.UserName}
                    </span>
                  )}
                  {selectedWriteOff?.Systime && (
                    <span>
                      <b>Date:</b>{" "}
                      {new Date(selectedWriteOff.Systime).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {selectedWriteOff &&
              Array.isArray(selectedWriteOff.WiteOFFItems) &&
              selectedWriteOff.WiteOFFItems.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-2 text-left">
                        <b>S.No</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>Item Name</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>Item Type</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>Quantity</b>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedWriteOff.WiteOFFItems.map((item, idx) => (
                      <tr
                        key={item.ID || idx}
                        className="border-b border-gray-200"
                      >
                        <td className="p-2">{idx + 1}</td>
                        <td className="p-2">{item.ItemName || "-"}</td>
                        <td className="p-2">{item.ItemTypeName || "-"}</td>
                        <td className="p-2">{item.Quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No items found for this write-off entry.
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 backdrop-blur bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Delete Write-Off Entry</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this write-off entry?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                disabled={deleting}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50 flex items-center"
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
    </div>
  );
};

export default WriteOffList;
