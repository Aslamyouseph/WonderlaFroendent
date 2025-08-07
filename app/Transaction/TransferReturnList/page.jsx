"use client";
import { UserContext } from '@/app/context/UserContext';
import Axioscall from '@/app/Service/Axioscall';
import React, { useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const TransferReturnList = () => {
  const { user, branches, selectedBranch, selectedLocation } = useContext(UserContext);
  const [location, setLocation] = useState(null);
  console.log(location,"locationlocationlocation");
   
  
  // Get selected LocationId
  const selectedLocationId = selectedLocation?.LocationId ?? null;
  console.log("selectedLocationId:", selectedLocationId);

  // Branch info
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = selectedBranchObj?.id ?? null;
  const branchObj = branches.find((b) => b.code === selectedBranch || b.id === selectedBranch);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stockTransfers, setStockTransfers] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showReturnDetails, setShowReturnDetails] = useState(false);
  console.log(showReturnDetails,"showReturnDetailsshowReturnDetails");
  
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [editableBalances, setEditableBalances] = useState([]); // Array for multiple items
  const [saving, setSaving] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewEntry, setViewEntry] = useState(null);

  useEffect(() => {
  // When location changes, reset return modal
  setShowReturnDetails(false);
  setSelectedTransfer(null);
  setEditableBalances([]);
}, [selectedLocationId]);

  // ✅ Ensure BOTH branch and location IDs are ready
  useEffect(() => {
    if (branchObj?.id && selectedLocationId) {
      fetchEntries();
    }
  }, [branchObj?.id, selectedLocationId, pageNumber]);

  const fetchEntries = async () => {
    if (!branchObj?.id || !selectedLocationId) {
      console.log("Branch or Location ID not available yet");
      return;
    }

    setLoading(true);

    try {
      const params = {
        BranchId: parseInt(selectedBranchId),
        LocationId: parseInt(selectedLocationId),
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      console.log(params, "params being sent to API");

      const res = await Axioscall("GET", `GetStockTransferReturn`, params);
      console.log("==== response=====",res);
      
      setStockTransfers(res.data?.data || []);
      setTotalRecords(res.data?.totalRecords || 0);
    } catch (error) {
      console.error("Failed to fetch issue entries:", error);
      toast.error("Failed to fetch transfer entries");
    } finally {
      setLoading(false);
    }
  };

  const handleBalanceChange = (index, value) => {
    const updated = [...editableBalances];
    
    // Handle empty string case
    if (value === '') {
      updated[index] = '';
      setEditableBalances(updated);
      return;
    }
    
    // Check if the value contains decimal point or is not a whole number
    if (value.includes('.') || value.includes(',')) {
      toast.error("Only whole numbers are allowed. Decimal values are not permitted.");
      return; // Don't update the state
    }
    
    const numValue = parseInt(value, 10);
    
    // Check for NaN or non-integer values
    if (isNaN(numValue) || !Number.isInteger(Number(value))) {
      toast.error("Only whole numbers are allowed. Decimal values are not permitted.");
      return;
    }
    
    // Get the maximum allowed return quantity for this item
    const item = selectedTransfer?.TransferredItems?.[index];
    const maxReturn = (item?.Quantity ?? 0) - (item?.QuantityReturned ?? 0);
    
    // Validate and cap the value
    if (numValue > maxReturn) {
      toast.error(`Return quantity cannot exceed available balance of ${maxReturn}`);
      updated[index] = maxReturn;
    } else if (numValue < 0) {
      updated[index] = 0;
    } else {
      updated[index] = numValue;
    }
    
    setEditableBalances(updated);
  };

  const validateReturnQuantities = () => {
    let hasValidReturn = false;
    let validationErrors = [];

    editableBalances.forEach((qty, index) => {
      const item = selectedTransfer.TransferredItems[index];
      const returnQty = parseInt(qty, 10) || 0;
      const maxReturn = (item?.Quantity ?? 0) - (item?.QuantityReturned ?? 0);
      
      if (returnQty > 0) {
        if (returnQty > maxReturn) {
          validationErrors.push(`${item.ItemTypeName || item.itemName}: Return quantity (${returnQty}) exceeds available balance (${maxReturn})`);
        } else {
          hasValidReturn = true;
        }
      }
    });

    return { hasValidReturn, validationErrors };
  };

  const createReturnPayload = () => {
    // Create items array with only items that have return quantities > 0
    const itemsToReturn = [];
    
    editableBalances.forEach((qty, index) => {
      const returnQty = parseInt(qty, 10) || 0;
      
      // Only include items with return quantity > 0
      if (returnQty > 0) {
        const item = selectedTransfer.TransferredItems[index];
        const maxReturn = (item?.Quantity ?? 0) - (item?.QuantityReturned ?? 0);
        
        if (returnQty <= maxReturn) {
          itemsToReturn.push({
            ItemID: item.ItemID,
            Quantity: returnQty,
          });
        }
      }
    });

    return {
      ID: 0,
      FromLocationId: parseInt(selectedLocation.LocationId),
      ToLocationId: parseInt(selectedTransfer.FromLocation),
      Remarks: selectedTransfer.Remark || "",
      TransferDate: new Date().toISOString(),
      UserID: user?.ID,
      BranchID: selectedBranchId,
      Type:
        selectedLocation?.LocationType === 1
          ? 1
          : selectedLocation?.LocationType === 2
          ? 2
          : null,
      TransferReturnId: selectedTransfer.ID,
      Items: itemsToReturn,
    };
  };

  const handleSave = async () => {
    if (!selectedTransfer || !selectedTransfer.TransferredItems) {
      toast.error("No transfer selected or items found.");
      return;
    }

    // Validate return quantities
    const { hasValidReturn, validationErrors } = validateReturnQuantities();

    // Show validation errors if any
    if (validationErrors.length > 0) {
      toast.error(`Validation Error: ${validationErrors.join('; ')}`);
      return;
    }

    if (!hasValidReturn) {
      toast.error("Please enter valid return quantities for at least one item.");
      return;
    }

    setSaving(true);

    // Create payload with only items that have return qty > 0
    const payload = createReturnPayload();

    if (payload.Items.length === 0) {
      toast.error("No valid items to return.");
      setSaving(false);
      return;
    }

    console.log("Return Transfer Payload:", payload);

    try {
      const response = await Axioscall("POST", "InsertTransferEntry", payload);

      if (response?.data?.success) {
        toast.success("Return transfer submitted successfully!");
        setShowReturnDetails(false);
        setEditableBalances([]);
        setSelectedTransfer(null);
        fetchEntries();
      } else {
        toast.error(response?.data?.message || "Failed to submit return.");
      }
    } catch (error) {
      console.error("Submit transfer error:", error);
      toast.error(error?.response?.data?.message || "Failed to submit return.");
    } finally {
      setSaving(false);
    }
  };

  const initializeReturnModal = (transfer) => {
    setSelectedTransfer(transfer);
    // Initialize editableBalances array with 0 for each item (user can edit as needed)
    const initialBalances = (transfer.TransferredItems || []).map(() => 0);
    setEditableBalances(initialBalances);
    setShowReturnDetails(true);
  };

  const resetReturnModal = () => {
    setShowReturnDetails(false);
    setEditableBalances([]);
    setSelectedTransfer(null);
  };

  return (
    <div>
      <div className="p-2 bg-gray-100 min-h-screen mt-8">
        <div className="p-4 md:p-8 w-full min-h-screen bg-gray-50 shadow-lg">
          <h1 className="text-3xl font-bold text-center mb-4"> 
            Stock Transfer List With Return  
            <br /> 
            <span style={{fontSize:'17px'}}>Sub Store To Main Store</span> 
          </h1> 
          <br />
          
          <hr className="my-6 border-gray-300" />

          {loading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading transfers...</span>
            </div>
          )}

          {/* Stock Transfers Table */}
          <div className="mb-8 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th className="p-2 text-left"></th>
                  <th className="p-2 text-left"><b>SI No</b></th>
                  <th className="p-2 text-left"><b>Number</b></th>
                  <th className='p-2 text-left'>From Location</th>
                  <th className='p-2 text-left'>To Location</th>
                  <th className="p-2 text-left"><b>Date</b></th>
                  <th className="p-2 text-left"><b>Remark</b></th>
                  <th className="p-2 text-left"><b>Status</b></th>
                  <th className="p-2 text-right"><b>Action</b></th>
                </tr>
              </thead>
              <tbody>
                {stockTransfers.length > 0 ? (
                  stockTransfers.map((transfer, index) => (
                    <tr key={transfer.ID} className="hover:bg-gray-50">
                      <td className="p-2 w-4 text-center"></td>
                      <td className="p-2">{(pageNumber - 1) * pageSize + index + 1}</td>
                      <td className="p-2">{transfer.NumberFormat}</td>
                      <td className="p-2">{transfer.fromLocationName}</td>
                      <td className="p-2">{transfer.toLocationName}</td>
                      <td className="p-2">
                        {new Date(transfer.TransferDate).toLocaleDateString("en-IN")}
                      </td>
                      <td className="p-2">
                        {transfer.TransferredItems?.map(item => item.Remark).filter(Boolean).join(', ') || " "}
                      </td>
                      <td className="p-2 font-semibold">
                        <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                          {transfer.Status === 0 ? "Pending" : "Completed"}
                        </span>
                      </td>
                      <td className="p-2 text-right">
                        <button
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium mr-2"
                          onClick={() => {
                            setViewEntry(transfer);
                            setViewModalOpen(true);
                          }}
                        >
                          View
                        </button>
                        <button
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm font-medium"
                          onClick={() => initializeReturnModal(transfer)}
                        >
                          Return
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="p-4 text-center text-gray-500">
                      {loading ? "Loading..." : "No data found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex justify-end items-center mt-4 gap-2">
              <button
                disabled={pageNumber === 1 || loading}
                onClick={() => setPageNumber((p) => p - 1)}
                className="px-2 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span>Page {pageNumber} of {totalPages}</span>
              <button
                disabled={pageNumber === totalPages || loading}
                onClick={() => setPageNumber((p) => p + 1)}
                className="px-2 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>

          {/* Return Details Section */}
          {showReturnDetails && selectedTransfer && (
            <>
              <h2 className="text-xl font-bold mb-4 mt-4">
                Return Details for Transfer:{" "}
                <span className="text-blue-700">{selectedTransfer.NumberFormat}</span>
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="p-2 text-left"><b>Item</b></th>
                      <th className='p-2 text-left'><b>Issued</b></th>
                      <th className="p-2 text-left"><b>Returned</b></th>
                      <th className="p-2 text-left"><b>Balance</b></th>
                      <th className="p-2 text-left"><b>Return Qty</b></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedTransfer.TransferredItems || []).map((item, index) => {
                      const maxReturn = (item.Quantity ?? 0) - (item.QuantityReturned ?? 0);
                      const currentReturnQty = editableBalances[index] || 0;
                      
                      return (
                        <tr key={index} className="border-b border-gray-200">
                          <td className="p-2">{item.itemName}</td>
                          <td className="p-2">{item.Quantity ?? 0}</td>
                          <td className="p-2">{item.QuantityReturned ?? 0}</td>
                          <td className="p-2 font-semibold">{maxReturn}</td>
                          <td className="p-2">
                            <input
                              type="number"
                              value={editableBalances[index] ?? ""}
                              onChange={(e) => handleBalanceChange(index, e.target.value)}
                              onKeyPress={(e) => {
                                // Prevent decimal point, comma, and other non-integer characters
                                if (e.key === '.' || e.key === ',' || e.key === '-' || e.key === '+' || e.key === 'e' || e.key === 'E') {
                                  e.preventDefault();
                                  toast.error("Only whole numbers are allowed.");
                                }
                              }}
                              onPaste={(e) => {
                                // Handle paste events to prevent decimal values
                                const pasteData = e.clipboardData.getData('text');
                                if (pasteData.includes('.') || pasteData.includes(',') || isNaN(pasteData) || !Number.isInteger(Number(pasteData))) {
                                  e.preventDefault();
                                  toast.error("Only whole numbers are allowed.");
                                }
                              }}
                              onBlur={(e) => {
                                // Additional validation on blur
                                const value = e.target.value;
                                if (value && (!Number.isInteger(Number(value)) || value.includes('.'))) {
                                  toast.error("Only whole numbers are allowed.");
                                  handleBalanceChange(index, Math.floor(Number(value)).toString());
                                  return;
                                }
                                
                                const numValue = parseInt(value, 10) || 0;
                                if (numValue > maxReturn) {
                                  toast.error(`Maximum return quantity for ${item.ItemTypeName || item.itemName} is ${maxReturn}`);
                                }
                              }}
                              min="0"
                              max={maxReturn}
                              step="1"
                              disabled={maxReturn <= 0}
                              className={`w-24 rounded border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                maxReturn <= 0 
                                  ? 'bg-gray-100 cursor-not-allowed border-gray-300' 
                                  : currentReturnQty > maxReturn
                                  ? 'border-red-500 bg-red-50'
                                  : 'border-gray-300'
                              }`}
                              placeholder={maxReturn > 0 ? "0" : "N/A"}
                            />
                            {maxReturn <= 0 && (
                              <div className="text-xs text-gray-500 mt-1">No balance to return</div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end mt-6 gap-4">
                <button
                  className="px-6 py-2 rounded-lg font-bold bg-gray-500 hover:bg-gray-600 text-white transition-colors"
                  onClick={resetReturnModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  className={`px-6 py-2 rounded-lg font-bold transition-colors ${
                    saving
                      ? "bg-gray-400 opacity-50 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </div>
                  ) : (
                    "Submit Return Transfer"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* View Modal */}
      {viewModalOpen && viewEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur  bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            
            {/* Header */}
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Stock Transfer Details</h2>
              <button
                className="text-white text-2xl font-bold hover:text-blue-200 transition-colors focus:outline-none cursor-pointer"
                onClick={() => setViewModalOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5">
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold text-gray-700">Number:</span>{" "}
                  <span className="text-gray-900">{viewEntry.NumberFormat}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-700">Date:</span>{" "}
                  <span className="text-gray-900">
                    {viewEntry.TransferDate
                      ? new Date(viewEntry.TransferDate).toLocaleDateString("en-IN")
                      : ""}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <span className="font-semibold text-gray-700">Status:</span>{" "}
                  <span className="text-gray-900">
                    {viewEntry.Status === 0 ? "Pending" : "Completed"}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-blue-100">
                    <tr>
                      <th className="p-2 text-left font-semibold text-blue-700">Item</th>
                      <th className="p-2 text-left font-semibold text-blue-700">Issued</th>
                      <th className="p-2 text-left font-semibold text-blue-700">Returned</th>
                      <th className="p-2 text-left font-semibold text-blue-700">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewEntry.TransferredItems || []).map((item, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
                      >
                        <td className="p-2 text-gray-800">{item.itemName}</td>
                        <td className="p-2 text-gray-800">{item.Quantity}</td>
                        <td className="p-2 text-gray-800">{item.QuantityReturned ?? 0}</td>
                        <td className="p-2 text-gray-800">
                          {(item.Quantity ?? 0) - (item.QuantityReturned ?? 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TransferReturnList