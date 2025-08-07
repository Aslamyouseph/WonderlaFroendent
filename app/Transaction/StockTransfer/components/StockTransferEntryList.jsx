"use client";
import React, { useEffect, useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";
import toast from "react-hot-toast";

const StockTransferEntryList = ({ reloadTrigger, selectedBranchId, selectedLocationId  }) => {
  const [stockTransferEntries, setStockTransferEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [localReload, setLocalReload] = useState(0);

  useEffect(() => {
    const fetchStockTransferEntries = async () => {
      setLoading(true);
      try {
         const params = {};
    if (selectedBranchId) params.BranchId = selectedBranchId;
    if (selectedLocationId) params.LocationId = selectedLocationId;

         
        const res = await Axioscall("GET",`GetTransferEntry`,params);
        console.log(res,"Transfer Entry Response");
          const rawData = Array.isArray(res.data)
      ? res.data
      : res.data?.data || res.data;

    // Flatten TransferItems with parent data
    const mappedData = rawData.flatMap(entry =>
      entry.TransferItems.map(item => ({
        ...item,
        Remarks: entry.Remarks,
        TransferId: entry.ID,
        FromLocationName: entry.FromLocationName,
        ToLocationName: entry.ToLocationName
      }))
    );

      setStockTransferEntries(mappedData);
      } catch (error) {
        console.error("❌ Error fetching GetTransferEntry:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStockTransferEntries();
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
  const paginatedEntries = Array.isArray(stockTransferEntries)
    ? stockTransferEntries.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      )
    : [];

  const handleView = (entry) => {
    setSelectedEntry(entry);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setSelectedEntry(null);
  };

  const handleDeleteClick = (entry) => {
    setEntryToDelete(entry);
    setDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setEntryToDelete(null);
  };

 const handleDeleteConfirm = async () => {
    if (!entryToDelete || !entryToDelete.TransferId) {
      toast.error("Invalid entry selected for deletion.");
      setDeleting(false);
      return;
    }
    setDeleting(true);
    try {
      await Axioscall("POST", `DeleteTransferEntry`, {
        TransferEntryID: entryToDelete.TransferId,
      });
      setDeleteDialogOpen(false);
      setEntryToDelete(null);
      toast.success("Deleted Successfully")
      setLocalReload((prev) => prev + 1); // Trigger reload
    } catch (error) {
      console.error("Error deleting transfer entry:", error);
      toast.error("Error to Delete")
      // Optionally show an error message
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mt-2">
      <span className="font-semibold">Stock Transfer Entries</span>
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
      <th className="p-2 text-left"><b>S.No</b></th>
      <th className="p-2 text-left"><b>From Location</b></th>
      <th className="p-2 text-left"><b>To Location</b></th>
      <th className="p-2 text-left"><b>Remark</b></th>
      

      <th className="p-2 text-right"><b>Action</b></th>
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
          <td className="p-2">{entry.FromLocationName}</td>
          <td className="p-2">{entry.ToLocationName}</td>
          <td className="p-2">{entry.Remarks || "-"}</td>
          <td className="p-2 text-right">
            <button
              onClick={() => handleView(entry)}
              className="text-blue-600 hover:text-blue-800 p-1 mr-2"
              title="View"
            >
              <FaEye />
            </button>
            <button
              onClick={() => handleDeleteClick(entry)}
              className="text-red-600 hover:text-red-800 p-1"
              title="Delete"
            >
              <FaTrash />
            </button>
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan={6} className="p-4 text-center text-gray-500">
          No stock transfer entries found.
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
                  Array.isArray(stockTransferEntries)
                    ? stockTransferEntries.length
                    : 0
                )}{" "}
                of{" "}
                {Array.isArray(stockTransferEntries)
                  ? stockTransferEntries.length
                  : 0}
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
                    (Array.isArray(stockTransferEntries)
                      ? stockTransferEntries.length
                      : 0)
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
      {/* Modal for Transfer Items */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4">
              <h2 className="text-xl font-bold text-white text-center w-full">
                Transfer Items
              </h2>
              {(selectedEntry?.UserName || selectedEntry?.TransferDate) && (
                <div className="text-sm text-white mt-2 flex flex-col items-center">
                  {selectedEntry?.UserName && (
                    <span>
                      <b>User Name:</b> {selectedEntry.UserName}
                    </span>
                  )}
                  {selectedEntry?.TransferDate && (
                    <span>
                      <b>Date:</b>{" "}
                      {new Date(selectedEntry.TransferDate).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {selectedEntry ? (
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
                        <b>From</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>To</b>
                      </th>

                      <th className="p-2 text-left">
                        <b>Quantity</b>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2">1</td>
                      <td className="p-2">{selectedEntry.ItemName || "-"}</td>
                      <td className="p-2">{selectedEntry.ItemTypeName || "-"}</td>
                      <td className="p-2">{selectedEntry.FromLocationName || "-"}</td>
                      <td className="p-2">{selectedEntry.ToLocationName || "-"}</td>
                      <td className="p-2">{selectedEntry.Quantity}</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No items found for this transfer entry.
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
            <h3 className="text-lg font-bold mb-4">
              Delete Stock Transfer Entry
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this stock transfer entry?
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
export default StockTransferEntryList;
