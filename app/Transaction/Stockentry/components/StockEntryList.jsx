"use client";
import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { APIURL } from "../../../../config/config";
import { FaEye, FaTrash } from "react-icons/fa";
import { UserContext } from "@/app/context/UserContext";

const StockEntryList = ({ reloadTrigger, selectedBranchId }) => {
  const { branches, selectedBranch, user } = useContext(UserContext);
  console.log(user,"UUUUUUUUUUSSSSSSSSSSSSSEEEEEEEEEEEEEER");
  const stockEntryRight = user?.UserRights?.find((right) => right.PageId === 11);
const canDeleteStockEntry = stockEntryRight?.IsDelete === 1;
console.log("lllllllloooooooooooggggggggg",canDeleteStockEntry);


  
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const [stockEntries, setStockEntries] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // const [user, setUser] = useState(null);
  // console.log(user,"====================");
  

  // useEffect(() => {
  //   const storedUser = localStorage.getItem("user");
  //   if (storedUser) {
  //     setUser(JSON.parse(storedUser));
  //   }
  // }, []);

  const fetchStockEntries = async () => {
    setLoading(true);
    try {
      // Pass BranchID as a query parameter if available
      const params = selectedBranchId ? { BranchID: selectedBranchId } : {};
      const res = await axios.get(`${APIURL}/GetAllStock`, { params });
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || res.data;
      // Filter by selectedBranchId
      const filteredData = selectedBranchId
        ? data.filter(
            (entry) => String(entry.BranchID) === String(selectedBranchId)
          )
        : data;
      setStockEntries(filteredData);
      console.log("GetAllStock API Response:", filteredData);
    } catch (error) {
      console.error("Error fetching stock entries:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockEntries();
    // eslint-disable-next-line
  }, [reloadTrigger]);

  // Handle pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Paginated data
  const paginatedEntries = Array.isArray(stockEntries)
    ? stockEntries.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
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
    if (!entryToDelete) return;
    setDeleting(true);
    try {
      await axios.post(`${APIURL}/DeleteStock`, {
        StockEntryID: entryToDelete.StockEntryID,
      });
      setDeleteDialogOpen(false);
      setEntryToDelete(null);
      fetchStockEntries(); // Refresh the table
    } catch (error) {
      console.error("Error deleting stock entry:", error);
      // Optionally show an error message
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-center mt-2 mb-1">
        <span className="font-semibold">Stock Entries</span>
      </div>
      {loading ? (
        <div className="flex justify-center items-center min-h-[120px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className="mt-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th className="p-2 text-left">
                    <b>S.No</b>
                  </th>

                  <th className="p-2 text-left">
                    <b>Stock Type</b>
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
                {paginatedEntries.length > 0 ? (
                  paginatedEntries.map((entry, idx) => (
                    <tr
                      key={entry.StockEntryID || idx}
                      className="hover:bg-gray-50 border-b border-gray-200"
                    >
                      <td className="p-2">{page * rowsPerPage + idx + 1}</td>

                      <td className="p-2">{entry.StockTypeName}</td>
                      <td className="p-2">{entry.Remarks}</td>
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleView(entry)}
                          className="text-blue-600 hover:text-blue-800 p-1 mr-2 cursor-pointer"
                        >
                          <FaEye />
                        </button>
  {canDeleteStockEntry && (
  <button
    type="button"
    onClick={() => handleDeleteClick(entry)}
    className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
  >
    <FaTrash />
  </button>
)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-gray-500">
                      No stock entries found.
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
                  Array.isArray(stockEntries) ? stockEntries.length : 0
                )}{" "}
                of {Array.isArray(stockEntries) ? stockEntries.length : 0}
              </span>
              <div className="flex space-x-1">
                <button
                  onClick={() => handleChangePage(null, page - 1)}
                  disabled={page === 0}
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  onClick={() => handleChangePage(null, page + 1)}
                  disabled={
                    (page + 1) * rowsPerPage >=
                    (Array.isArray(stockEntries) ? stockEntries.length : 0)
                  }
                  className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal for StockEntryItemS */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4">
              <h2 className="text-xl font-bold text-white text-center w-full">
                Stock Entry Items
              </h2>
              {(selectedEntry?.UserName || selectedEntry?.EntryTime) && (
                <div className="text-sm text-white mt-2 flex flex-col items-center">
                  {selectedEntry?.UserName && (
                    <span>
                      <b>User Name:</b> {selectedEntry.UserName}
                    </span>
                  )}
                  {selectedEntry?.EntryTime && (
                   <span>
  <b>Date:</b>{" "}
  {new Date(selectedEntry.EntryTime)
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })}
</span>
                  )}
                </div>
              )}
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {/* Only display StockEntryItemS for the selected StockEntryID */}
              {selectedEntry &&
              Array.isArray(selectedEntry.StockEntryItemS) &&
              selectedEntry.StockEntryItemS.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-2 text-left">
                        <b>Item Name</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>Quantity</b>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEntry.StockEntryItemS.map((item, idx) => (
                      <tr
                        key={item.ItemEntryID || idx}
                        className="border-b border-gray-200"
                      >
                        <td className="p-2">{item.ItemName}</td>
                        <td className="p-2">{item.Quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No items found for this entry.
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 backdrop-blur bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Delete Stock Entry</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this stock entry?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                disabled={deleting}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50 flex items-center cursor-pointer"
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
    </>
  );
};

export default StockEntryList;
