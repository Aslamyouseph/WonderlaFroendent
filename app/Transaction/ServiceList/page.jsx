"use client";
import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { APIURL } from "@/config/config";
import { UserContext } from "@/app/context/UserContext";
import { FaArrowRight } from "react-icons/fa";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import Axioscall from "@/app/Service/Axioscall";
import toast from "react-hot-toast";

export default function ServiceIssueReturnView() {
  const { user, branches, selectedBranch, selectedLocation } = useContext(UserContext);
  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;




  const branchObj = branches?.find(
    (b) => b.code === selectedBranch || b.id === selectedBranch
  );
  const [items, setItems] = useState([
  // Example structure:
  // { id: 1, Name: 'Item A', quantity: 10, QuantityReturned: 2, PendingQuantity: 8 }
]);
  const [serviceData, setServiceData] = useState([]);
  const [selectedServiceEntry, setSelectedServiceEntry] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editableBalances, setEditableBalances] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [showReturnDetails, setShowReturnDetails] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewEntry, setViewEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [data, setData] = useState([]);
const [searchRemarks, setSearchRemarks] = useState("");
const [searchDateFrom, setSearchDateFrom] = useState("");
const [searchDateTo, setSearchDateTo] = useState("");
const [searchStatus, setSearchStatus] = useState(0);
const [hasMoreData, setHasMoreData] = useState(true);
const [returnQty, setReturnQty] = useState(0);
const pageSize = 10;
const [pageNumber, setPageNumber] = useState(1);
const [totalPages, setTotalPages] = useState(1);
 

  // useEffect(() => {
  //   setReturnQty(item.quantity - item.QuantityReturned);
  // }, [item]);

  const handleChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (value <= (item.PendingQuantity ?? item.quantity)) {
      setReturnQty(value);
    }
  };


  const handleAutoFetch = () => {
  if (!selectedEntry) return;

  const updatedItems = selectedEntry.ServiceItems.map((item) => ({
    ...item,
    returnInput: (item.quantity ?? 0) - (item.QuantityReturned ?? 0),
  }));

  setSelectedEntry((prev) => ({
    ...prev,
    ServiceItems: updatedItems,
  }));
};



    
    

const [totalCount, setTotalCount] = useState(0);


useEffect(() => {
  if (!selectedBranchId) return;

  const fetchEntries = async () => {
  try {
    setLoading(true);
    const params = {
      BranchID: selectedBranchId,
      PageNumber: pageNumber,
      PageSize: pageSize,
    };

    const res = await Axioscall("GET", `GetAllServiceEntryDatasWithItemWise`, params);
   // const entries = res.data?.data || [];

    // Set table entries and pagination
    setServiceData(res.data?.data || []);
if (res.data?.data?.[0]?.TotalPages) {
      setTotalPages(res.data.data[0].TotalPages);
    }
    } catch (error) {
    console.error("Failed to fetch service entries:", error);
  } finally {
    setLoading(false);
  }
};


  // const fetchEntries = async () => {
  //   try {
  //     setLoading(true);
  //     const params = {
  //       ...(selectedBranchId && { BranchID: selectedBranchId }),
  //       PageNumber: pageNumber,
  //       PageSize: pageSize,
  //     };

  //     const res = await Axioscall("GET", `GetAllServiceEntryDatasWithItemWise`, params);

  //     const data = Array.isArray(res.data?.data) ? res.data.data : res.data || [];

  //     if (res.data?.data?.[0]?.TotalPages) {
  //     setTotalPages(res.data.data[0].TotalPages);
  //   }

  //     setServiceData(data);
  //     setTotalCount(total);
  //   } catch (error) {
  //     console.error("Failed to fetch service entries:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  fetchEntries();
}, [selectedBranchId, pageNumber]);


const fetchData = async () => {
  try {
    const params = {};

    if (selectedBranchId) params.BranchId = selectedBranchId;
    if (searchText?.trim()) params.SearchNumber = searchText.trim();
    if (searchRemarks?.trim()) params.SearchRemarks = searchRemarks.trim();
    if (searchStatus === "Pending") params.CompletionStatus = "Pending";
    if (searchStatus === "Completed") params.CompletionStatus = "Completed";
    if (searchDateFrom) params.SearchDateFrom = searchDateFrom;
    if (searchDateTo) params.SearchDateTo = searchDateTo;

    const response = await Axioscall("GET", "SpGetAllServiceEntryDetailScer", params);
    const data = Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];

    setServiceData(data);
  } catch (error) {
    console.error("Error fetching data", error);
  }
};







  // Handle Return Click for Service List
  // const handleReturnClick = (entry) => {
  //   setSelectedEntry(entry);
  //   // Initialize balances for each item in ServiceItems
  //   const balances = (entry.ServiceItems || []).map(
  //     (item) => item.quantity // or set to 0 if you want to start empty
  //   );
  //   setEditableBalances(balances);
  //   setShowReturnDetails(true);
  // };


const handleReturnClick = (entry) => {
  const updatedItems = (entry.ServiceItems || []).map((item) => {
    const pending = item.PendingQuantity ?? ((item.quantity ?? 0) - (item.QuantityReturned ?? 0));
    return {
      ...item,
      returnInput: pending, // auto-fill returnInput with PendingQuantity
    };
  });

  setSelectedEntry({
    ...entry,
    ServiceItems: updatedItems,
  });

  setRemarks("");
  setShowReturnDetails(true);
};


  const handleBalanceChange = (index, value) => {
    const newBalances = [...editableBalances];
    newBalances[index] = value;
    setEditableBalances(newBalances);
  };


  

const handleSave = async () => {
  if (!selectedEntry) return;

  const items =
    selectedEntry.ServiceItems?.filter((item) => {
      const qty = parseFloat(item.returnInput ?? "0");
      return qty > 0;
    }).map((item) => ({
      Quantity: parseFloat(item.returnInput),
      ItemID: item.ItemID,
    })) || [];

  const payload = {
    ID: 0,
    Remarks: remarks,
    ServiceDate: new Date().toISOString(),
    UserID: user?.ID,
    BranchID: branchObj?.id,
    Type: 2,
    ServicedId: selectedEntry.ServiceEntryId,
    Items: items,
  };

   if (items.length === 0) {
    toast.error("Please enter at least one valid return quantity.");
    return;
  }

 

  try {
    await Axioscall("POST", `InsertServiceEntry`, payload);
    toast.success("Return details saved successfully!");
    setShowReturnDetails(false);
    setSelectedEntry(null);
    setRemarks("");
    fetchData();
  } catch (error) {
    console.error(error);
    toast.error("Failed to save return details.");
  }
};




  // Flatten ServiceEntries for table display (computed on render)
  const flatServiceEntries = Array.isArray(serviceData) ? serviceData : [];

  

  // Add a log before rendering the table
  console.log("Rendering flatServiceEntries:", flatServiceEntries);
  // Permission check for location type
  const [showNoPermission, setShowNoPermission] = useState(false);
  useEffect(() => {
    if (selectedLocation && selectedLocation.LocationType !== 1) {
      setShowNoPermission(true);
    } else {
      setShowNoPermission(false);
    }
  }, [selectedLocation]);

  if (showNoPermission) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in p-8 flex flex-col items-center">
          <button
            className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl cursor-pointer"
            onClick={() => {
              setShowNoPermission(false);
              // Optionally, redirect or clear selected location
              window.location.href = "/superadminModule";
            }}
            aria-label="Close"
            type="button"
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            No Permission
          </h2>
          <p className="text-gray-700 text-center mb-6">
            You have no permission, only main location can access this page.
          </p>
        </div>
      </div>
    );
  }
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <WonderlaLoader />
      </div>
    );
  }
  
 

  return (
    <div className="p-2 bg-gray-100 min-h-screen mt-8">
      <div className="p-4 md:p-8 w-full min-h-screen bg-gray-50 shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-4">
          Service List With Return
        </h1>
<div className="flex flex-col md:flex-row gap-4 mb-4">
  {/* Search Input */}
  <div className="flex-1">
    <label className="block text-sm font-medium mb-1">Search Number</label>
    <input
      type="text"
      placeholder="Search number..."
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      className="w-full rounded-md border border-gray-300 px-3 py-2"
    />
  </div>
  <div className="flex-1">
    <label className="block text-sm font-medium mb-1">Remark</label>
    <input
      type="text"
      placeholder="Search remarks..."
      value={searchRemarks}
      onChange={(e) => setSearchRemarks(e.target.value)}
      className="w-full rounded-md border border-gray-300 px-3 py-2"
    />
  </div>
  
  <div className="flex-1">
  <label className="block text-sm font-medium mb-1">Status</label>
  <select
    value={searchStatus}
    onChange={(e) => setSearchStatus(e.target.value)}
    className="w-full rounded-md border border-gray-300 px-3 py-2"
  >
    <option value="">-- Select Status --</option>
    <option value="Pending">Pending</option>
    <option value="Completed">Completed</option>
  </select>
</div>

  {/* Date From */}
  <div>
    <label className="block text-sm font-medium mb-1">Date From</label>
    <input
      type="date"
      value={searchDateFrom}
      onChange={(e) => setSearchDateFrom(e.target.value)}
      className="w-full rounded-md border border-gray-300 px-3 py-2"
    />
  </div>

  {/* Date To */}
  <div>
    <label className="block text-sm font-medium mb-1">Date To</label>
    <input
      type="date"
      value={searchDateTo}
      onChange={(e) => setSearchDateTo(e.target.value)}
      className="w-full rounded-md border border-gray-300 px-3 py-2"
    />
  </div>

  {/* Search Button */}
  <div className="flex items-end">
    <button
      onClick={fetchData}
      className="px-4 py-2 bg-blue-600 text-white rounded-md h-[42px]"
    >
      Search
    </button>
  </div>
</div>










        <hr className="my-6 border-gray-300" />

        {/* Table 1: Service Entries */}
        <div className="mb-8 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blue-50">
              <tr>
                <th className="p-1 text-center text-xs w-4"></th>
                {/* Arrow indicator column */}
                <th className="p-2 text-left">
                  <b>SI No</b>
                </th>
                <th className="p-2 text-left">
                  <b>Number</b>
                </th>
                <th className="p-2 text-left">
                  <b>ServiceDate</b>
                </th>
                <th className="p-2 text-left">
                  <b>Remarks</b>
                </th>
                <th className="p-2 text-left">
                  Status
                </th>
                <th className="p-2 text-right">
                  <b>Action</b>
                </th>
              </tr>
            </thead>
            <tbody>
           {flatServiceEntries.length === 0 ? (
  <tr>
    <td colSpan="7" className="text-center text-gray-500 py-4">
      No data.
    </td>
  </tr>
) : (
  flatServiceEntries.map((entry, idx) => {
    const isSelected =
      selectedEntry && entry.ServiceEntryId === selectedEntry.ServiceEntryId;

    return (
      <tr
        key={entry.ServiceEntryId}
        className={`transition-colors duration-200 ${
          isSelected ? "bg-yellow-200" : "hover:bg-gray-50"
        }`}
      >
        <td className="p-1 w-4 text-center"></td>
        <td className="p-2">{idx + 1}</td>
        <td className="p-2">{entry.NumberFormat}</td>
        <td className="p-2">
          {entry.ServiceDate
            ? new Date(entry.ServiceDate).toLocaleDateString()
            : ""}
        </td>
        <td className="p-2">{entry.Remarks}</td>
        <td className="p-2">
          {entry.ServiceItems.every(
            (item) => item.quantity === item.QuantityReturned
          ) ? (
            <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              Completed
            </span>
          ) : (
            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              Pending
            </span>
          )}
        </td>
        <td className="p-2 text-right">
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium transition-colors mr-2 cursor-pointer"
            onClick={() => {
              setViewEntry(entry);
              setViewModalOpen(true);
            }}
          >
            View
          </button>
         <button
  className={`${
    entry.ServiceItems.every(
      (item) => item.quantity === item.QuantityReturned
    )
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-green-600 hover:bg-green-700 cursor-pointer"
  } text-white px-3 py-1 rounded text-sm font-medium transition-colors`}
  onClick={() => handleReturnClick(entry)}
  disabled={entry.ServiceItems.every(
    (item) => item.quantity === item.QuantityReturned
  )}
>
  Return
</button>
        </td>
      </tr>
    );
  })
)}

            </tbody>
          </table>
<div className="flex items-center gap-4 justify-end mt-4">
  <button
    onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
    disabled={pageNumber === 1}
    className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
  >
    Previous
  </button>

  <span className="text-sm text-gray-700">
    Page {pageNumber} of {totalPages}
  </span>

  <button
    onClick={() => setPageNumber(prev => Math.min(prev + 1, totalPages))}
    disabled={pageNumber === totalPages}
    className="px-2 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
  >
    Next
  </button>
</div>

        </div>

        {/* Table 2: Return Details */}
        {showReturnDetails && selectedEntry && (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Remarks</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <h2 className="text-xl font-bold mb-4 mt-4">
              Return Details for: {" "}
              <span className="text-blue-700">
                {selectedEntry.NumberFormat}
              </span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="p-2 text-left">
                      <b>Name</b>
                    </th>
                    <th className="p-2 text-left">
                      <b>Quantity</b>
                    </th>
                    <th className="p-2 text-left">
                      <b>Returned</b>
                    </th>
                    <th className="p-2 text-left">
                      <b>Return</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
{(selectedEntry.ServiceItems || []).map((item, idx) => {
  const maxQty = item.quantity;

  return (
    <tr key={idx} className="border-b border-gray-200">
      <td className="p-2">{item.Name}</td>
      <td className="p-2">{item.quantity}</td>
      <td className="p-2">{item.QuantityReturned ?? 0}</td>
      <td className="p-2">
        {/* <input
      type="number"
      min={0}
      max={maxQty}
      value={item.PendingQuantity ?? 0}
      onChange={(e) => {
        let newValue = parseInt(e.target.value || "0", 10);
        if (newValue > maxQty) newValue = maxQty;

        const updatedItems = [...selectedEntry.ServiceItems];
        updatedItems[idx] = {
          ...updatedItems[idx],
          returnInput: newValue,
        };

        setSelectedEntry((prev) => ({
          ...prev,
          ServiceItems: updatedItems,
        }));
      }}
      className="w-24 rounded border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    /> */}

 <input
  type="number"
  min={0}
  max={item.PendingQuantity ?? ((item.quantity ?? 0) - (item.QuantityReturned ?? 0))}
  value={item.returnInput ?? ""}
  onChange={(e) => {
    let newValue = parseInt(e.target.value || "0", 10);
    const maxReturnable = item.PendingQuantity ?? ((item.quantity ?? 0) - (item.QuantityReturned ?? 0));

    if (newValue > maxReturnable) {
      toast.error(`Cannot return more than pending quantity (${maxReturnable})`);
      return;
    }

    const updatedItems = [...selectedEntry.ServiceItems];
    updatedItems[idx] = {
      ...updatedItems[idx],
      returnInput: newValue,
    };

    setSelectedEntry((prev) => ({
      ...prev,
      ServiceItems: updatedItems,
    }));
  }}
  className="w-24 rounded border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
/>


      </td>
    </tr>
  );
})}


                </tbody>
              </table>
            </div>
 <div className="flex justify-end mt-6 gap-4">
  <button
    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold transition-colors cursor-pointer"
    onClick={handleAutoFetch}
  >
    Auto Fetch
  </button>
  <button
    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold transition-colors cursor-pointer"
    onClick={handleSave}
  >
    Save Return Details
  </button>
</div>


          
          </>
        )}
      </div>
      {viewModalOpen && viewEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-0 relative border border-blue-200">
            <div className="bg-blue-600 rounded-t-2xl px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Service Entry Details
              </h2>
              <button
                className="text-white text-2xl font-bold hover:text-blue-200 transition-colors focus:outline-none cursor-pointer"
                onClick={() => setViewModalOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <div className="px-6 py-5">
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold text-gray-700">Number:</span>{" "}
                  <span className="text-gray-900">
                    {viewEntry.NumberFormat}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-gray-700">Date:</span>{" "}
                  <span className="text-gray-900">
                    {viewEntry.ServiceDate
                      ? new Date(viewEntry.ServiceDate).toLocaleDateString()
                      : ""}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <span className="font-semibold text-gray-700">Remarks:</span>{" "}
                  <span className="text-gray-900">{viewEntry.Remarks}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-blue-100">
                    <tr>
                      <th className="p-2 text-left font-semibold text-blue-700">
                        Name
                      </th>
                      <th className="p-2 text-left font-semibold text-blue-700">
                        Quantity
                      </th>
                      <th className="p-2 text-left font-semibold text-blue-700">
                        Returned
                      </th>
                      <th className="p-2 text-left font-semibold text-blue-700">
                        Pending
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewEntry.ServiceItems || []).map((item, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
                      >
                        <td className="p-2 text-gray-800">{item.Name}</td>
                        <td className="p-2 text-gray-800">{item.quantity}</td>
                        <td className="p-2 text-gray-800">{item.QuantityReturned ?? 0}</td>
                        <td className="p-2 text-gray-800">{item.PendingQuantity ?? ((item.quantity ?? 0) - (item.QuantityReturned ?? 0))}</td>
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
  );
}
