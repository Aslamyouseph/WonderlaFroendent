"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { APIURL } from "../../../../config/config";
import { FaEye, FaTrash } from "react-icons/fa";
import Axioscall from "@/app/Service/Axioscall";

const ServiceEntryList = ({ reloadTrigger, selectedBranchId }) => {
  const [serviceEntry, setServiceEntry] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [localReload, setLocalReload] = useState(0);
  
  // Server-side pagination state
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    const fetchServiceEntries = async () => {
      setLoading(true);
      try {
        const params = {
          ...(selectedBranchId && { BranchID: selectedBranchId }),
          PageNumber: pageNumber,
          PageSize: pageSize,
        };
        
        const res = await Axioscall("GET", `GetServiceEntry`, params);
        console.log("API Response from GetServiceEntry:", res);
        
        // Handle different response structures
        if (res.data) {
          // If API returns paginated data with metadata
          if (res.data.data && res.data.totalPages) {
            setServiceEntry(res.data.data);
            setTotalPages(res.data.totalPages);
            setTotalRecords(res.data.totalRecords || res.data.data.length);
          } 
          // If API returns direct array
          else if (Array.isArray(res.data)) {
            setServiceEntry(res.data);
            // For client-side pagination fallback
            setTotalRecords(res.data.length);
            setTotalPages(Math.ceil(res.data.length / pageSize));
          }
          // If API returns nested data
          else {
            const data = res.data.data || res.data;
            setServiceEntry(Array.isArray(data) ? data : []);
            setTotalRecords(Array.isArray(data) ? data.length : 0);
            setTotalPages(Math.ceil((Array.isArray(data) ? data.length : 0) / pageSize));
          }
        }
        
        console.log("✅ API Response from GetServiceEntry:", res.data);
      } catch (error) {
        console.error("❌ Error fetching GetServiceEntry:", error);
        setServiceEntry([]);
        setTotalPages(1);
        setTotalRecords(0);
      } finally {
        setLoading(false);
      }
    };
    
    fetchServiceEntries();
  }, [reloadTrigger, localReload, selectedBranchId, pageNumber, pageSize]);

  // Pagination handlers
  const handleChangePageSize = (event) => {
    const newPageSize = parseInt(event.target.value, 10);
    setPageSize(newPageSize);
    setPageNumber(1); // Reset to first page when changing page size
  };

  const handlePreviousPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, totalPages));
  };

  const handleView = (entry) => {
    setSelectedService(entry);
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setSelectedService(null);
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
    if (!entryToDelete || !entryToDelete.ID) {
      alert("Invalid entry selected for deletion.");
      setDeleting(false);
      return;
    }
    setDeleting(true);
    try {
      await axios.post(`${APIURL}/DeleteServiceEntry`, {
        ServiceID: entryToDelete.ID,
      });
      setDeleteDialogOpen(false);
      setEntryToDelete(null);
      setLocalReload((prev) => prev + 1); // Trigger reload
    } catch (error) {
      console.error("Error deleting service entry:", error);
      // Optionally show an error message
    } finally {
      setDeleting(false);
    }
  };

  // Calculate display range for pagination info
  const startRecord = (pageNumber - 1) * pageSize + 1;
  const endRecord = Math.min(pageNumber * pageSize, totalRecords);

  return (
    <div className="mt-2">
      <span className="font-semibold">Service Entries</span>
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
                  <th className="p-2 text-right">
                    <b>Action</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                {serviceEntry.length > 0 ? (
                  serviceEntry.map((entry, idx) => (
                    <tr
                      key={entry.ID || idx}
                      className="hover:bg-gray-50 border-b border-gray-200"
                    >
                      <td className="p-2">{(pageNumber - 1) * pageSize + idx + 1}</td>
                      <td className="p-2">{entry.NumberFormat}</td>
                      <td className="p-2">{entry.Remarks}</td>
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
                    <td colSpan={4} className="p-4 text-center text-gray-500">
                      No service entries found.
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
                value={pageSize}
                onChange={handleChangePageSize}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                {totalRecords > 0 ? `${startRecord}-${endRecord} of ${totalRecords}` : '0 of 0'}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  disabled={pageNumber === 1}
                  onClick={handlePreviousPage}
                  className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-700">
                  Page {pageNumber} of {totalPages}
                </span>
                <button
                  disabled={pageNumber === totalPages || totalPages === 0}
                  onClick={handleNextPage}
                  className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal for Service Entry Items */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4">
              <h2 className="text-xl font-bold text-white text-center w-full">
                Service Entry Items
              </h2>
              {(selectedService?.UserName || selectedService?.ServiceDate) && (
                <div className="text-sm text-white mt-2 flex flex-col items-center">
                  {selectedService?.UserName && (
                    <span>
                      <b>User Name:</b> {selectedService.UserName}
                    </span>
                  )}
                  {selectedService?.ServiceDate && (
                    <span>
                      <b>Date:</b>{" "}
                      {new Date(selectedService.ServiceDate).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="p-4 overflow-auto max-h-[60vh]">
              {selectedService &&
              Array.isArray(selectedService.ServiceEntryItemS) &&
              selectedService.ServiceEntryItemS.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-2 text-left">
                        <b>S.No</b>
                      </th>
                      <th className="p-2 text-left">
                        <b>Name</b>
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
                    {selectedService.ServiceEntryItemS.map((item, idx) => (
                      <tr
                        key={item.ID || idx}
                        className="border-b border-gray-200"
                      >
                        <td className="p-2">{idx + 1}</td>
                        <td className="p-2">{item.Name || "-"}</td>
                        <td className="p-2">{item.ItemType || "-"}</td>
                        <td className="p-2">{item.Quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No items found for this service entry.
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
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Delete Service Entry</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this service entry?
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
    </div>
  );
};

export default ServiceEntryList;