"use client";
import React, { useState, useEffect, useContext } from "react";
import { UserContext } from "@/app/context/UserContext";
import { FaEye, FaTrash, FaPrint } from "react-icons/fa";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import toast from "react-hot-toast";
import Axioscall from "@/app/Service/Axioscall";
import ReturnSlipPrinter from "./components/ReturnSlipPrinter";
export default function ServiceIssueReturnView() {
   const { user, branches, selectedBranch, selectedLocation } = useContext(UserContext);
   const branchObj = branches?.find(
     (b) => b.code === selectedBranch || b.id === selectedBranch
   );   
   const [selectedEntry, setSelectedEntry] = useState(null);
   
   const [editableBalances, setEditableBalances] = useState([]);
   const [serviceEntries, setServiceEntries] = useState([]);
   
   const [showReturnDetails, setShowReturnDetails] = useState(false);
   const [viewModalOpen, setViewModalOpen] = useState(false);
   const [viewEntry, setViewEntry] = useState(null);
   const [loading, setLoading] = useState(false);
   const [saving, setSaving] = useState(false);
const [searchText, setSearchText] = useState('');
const [searchRemarks, setSearchRemarks] = useState('');
const [searchStatus, setSearchStatus] = useState('');
const [searchDateFrom, setSearchDateFrom] = useState('');
const [searchDateTo, setSearchDateTo] = useState('');
const [serviceData, setServiceData] = useState([]);
//const [totalPages, setTotalPages] = useState(1);
const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
const pageSize = 10;
const [pageNumber, setPageNumber] = useState(1);
const [totalPages, setTotalPages] = useState(1);
  // For thermal print
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [issueToPrint, setIssueToPrint] = useState(null);







 

const fetchData = async () => {
  try {
    const params = {};

    if (selectedBranchId) params.BranchId = selectedBranchId;
    if (searchText?.trim()) params.SearchNumber = searchText.trim();
    if (searchRemarks?.trim()) params.SearchRemarks = searchRemarks.trim();
    if (searchStatus) params.CompletionStatus = searchStatus;
    if (searchDateFrom) params.SearchDateFrom = searchDateFrom;
    if (searchDateTo) params.SearchDateTo = searchDateTo;

    console.log("Sending Params:", params);

    const response = await Axioscall("GET", "SpGetAllContractorDetailScer", params);

    const data = Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];

    setServiceEntries(data);
  } catch (error) {
    console.error("Error fetching data", error);
  }
};


const fetchEntries = async () => {
  if (!branchObj?.id) {
    console.log("Branch object or ID not available yet");
    return;
  }

  setLoading(true);
  try {
    const params = {
      ...(selectedBranchId && { BranchID: selectedBranchId }),
      PageNumber: pageNumber,
      PageSize: pageSize,
    };

    const start = Date.now();
    const res = await Axioscall("GET", `GetAllIssueEntryContractorWise`, params);

    console.log("GetAllIssueEntryContractorWise API response:", res.data);

    setServiceEntries(res.data?.data || []);

    // Set total pages from first object if present
    if (res.data?.data?.[0]?.TotalPages) {
      setTotalPages(res.data.data[0].TotalPages);
    }

    const elapsed = Date.now() - start;
    const minDelay = 1500;
    if (elapsed < minDelay) {
      setTimeout(() => setLoading(false), minDelay - elapsed);
    } else {
      setLoading(false);
    }
  } catch (error) {
    console.error("Failed to fetch issue entries:", error);
    setLoading(false);
  }
};





  // const fetchEntries = async () => {
  //     if (!branchObj?.id) {
  //       console.log("Branch object or ID not available yet");
  //       return;
  //     }
      
  //     setLoading(true);
  //      try {
  //         const params = {
  //     ...(selectedBranchId && { BranchID: selectedBranchId }),
  //     PageNumber: pageNumber,
  //     PageSize: pageSize,
  //   };
  //        const start = Date.now();
  //        const res = await Axioscall("GET",`GetAllIssueEntryContractorWise`,params);
  //        console.log("GetAllIssueEntryContractorWise API response:", res.data);
  //        setServiceEntries(res.data?.data || []);
         
  //        const elapsed = Date.now() - start;
  //        const minDelay = 1500;
  //        if (elapsed < minDelay) {
  //          setTimeout(() => setLoading(false), minDelay - elapsed);
  //        } else {
  //          setLoading(false);
  //        }
  //      } catch (error) {
  //        console.error("Failed to fetch issue entries:", error);
  //        setLoading(false);
  //      }
  //    };

  

useEffect(() => {
  if (branchObj?.id) {
    fetchEntries();
  }
}, [branchObj?.id, pageNumber]);

   // After fetching serviceEntries, flatten for table display
  //  const flattenedIssues = serviceEntries.flatMap((contractor) =>
  //    (contractor.Issues || []).map((issue) => ({
  //      ...issue,
  //      ContractorId: contractor.ContractorId,
  //    }))
  //  );

   const remarks = "";

  //  const handleReturnClick = (issue) => {
  //    setSelectedEntry(issue);
  //    const balances = (issue.IssuedItems || []).map(
  //      (item) => item.Quantity - item.QuantityReturned
  //    );
  //    setEditableBalances(balances);
  //    setShowReturnDetails(true);
  //  };

const handleReturnClick = (issue) => {
  setSelectedEntry(issue);
  // Set pending quantities as initial return values
  const balances = (issue.IssuedItems || []).map((item) => {
    const issued = item.Quantity ?? 0;
    const returned = item.QuantityReturned ?? 0;
    return Math.max(0, issued - returned);
  });
  setEditableBalances(balances);
  setShowReturnDetails(true);
};


const handleAutoFetch = () => {
  if (!selectedEntry) return;

  const balances = (selectedEntry.IssuedItems || []).map(
    (item) => (item.Quantity ?? 0) - (item.QuantityReturned ?? 0)
  );

  setEditableBalances(balances);
};


  const handleBalanceChange = (index, value) => {
  const newBalances = [...editableBalances];
  const newValue = parseFloat(value) || 0;

  const issued = selectedEntry?.IssuedItems?.[index]?.Quantity ?? 0;
  const returned = selectedEntry?.IssuedItems?.[index]?.QuantityReturned ?? 0;
  const pending = Math.max(0, issued - returned);

  if (newValue > pending) {
    toast.error("Cannot return more than pending quantity.");
    return;
  }

  newBalances[index] = newValue;
  setEditableBalances(newBalances);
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


     

       const handleSave = async () => {
      if (!selectedEntry) return;
      
      setSaving(true);
      
      // Build the items array for the payload
      const items = selectedEntry.IssuedItems.map((item, idx) => ({
        quantity: parseFloat(editableBalances[idx]) || 0.0,
        itemId: item.ItemID || 0, // Make sure your real data has itemId
      }));

      const payload = {
        ID: 0,
        ContractorId: selectedEntry.ContractorId, // <-- from selectedEntry
        ContractorEmployee: selectedEntry.ContractorEmployee, // <-- 
       // from, selectedEntry,
        Remarks: remarks || "",
        UserID: parseInt(user?.ID) || 0,
        BranchID: parseInt(branchObj?.id) || 0,
        Type: 2, // Stock Issue type int for return
        IssuedId: selectedEntry.ID || 0, // Use the ID of the issue entry
        Items: items.map((item) => ({
          Quantity: item.quantity,
          ItemID: parseInt(item.itemId) || 0,
        })),
      };

      try {
        const response = await Axioscall("POST",`IssueEntryItems`, payload);
        toast.success("Return details saved successfully!");
        
        // Hide the return details table after successful save
        setShowReturnDetails(false);
        setSelectedEntry(null);
        setEditableBalances([]);
        
        // Refresh the page data
        await fetchEntries();
        
      } catch (error) {
        toast.error("Failed to save return details.");
        console.error(error);
      } finally {
        setSaving(false);
      }
    };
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
             <h2 className="text-2xl font-bold text-red-600 mb-4">No Permission</h2>
             <p className="text-gray-700 text-center mb-6">You have no permission, only main location can access this page.</p>
           </div>
         </div>
       );
     }

   return (
     <div className="p-2 bg-gray-100 min-h-screen mt-8">
       <div className="p-4 md:p-8 w-full min-h-screen bg-gray-50 shadow-lg">
         <h1 className="text-3xl font-bold text-center mb-4">
           Issue List With Return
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

         {/* Table 1: Service Entries or Loader */}
        {loading ? (
  <div className="flex justify-center items-center my-12">
    <WonderlaLoader />
  </div>
) : serviceEntries.length === 0 ? (
  <div className="text-center text-gray-500 font-medium my-12 text-lg">
    No data found.
  </div>
) : (
           <div className="mb-8 overflow-x-auto">
             <table className="w-full text-sm">
               <thead className="bg-blue-50">
                 <tr>
                   <th className="p-2 text-left"></th>
                   {/* Arrow indicator column */}
                   <th className="p-2 text-left">
                     <b>SI No</b>
                   </th>
                   <th className="p-2 text-left">
                     <b>Issue</b>
                   </th>
                   <th className="p-2 text-left">
                     <b>Date</b>
                   </th>
                   <th className="p-2 text-left">
                     <b>Contractor Employee</b>
                   </th>
                   <th className="p-2 text-left">
                     <b>Contractor Name</b>
                   </th>
                    <th className="p-2 text-left">
                     <b>Contractor Address</b>
                   </th>
                   <th className="p-2 text-left">
                    <b>Status</b>
                   </th>
                    

                   <th className="p-2 text-right">
                     <b>Action</b>
                   </th>
                 </tr>
               </thead>
               <tbody>
                {serviceEntries.map((issue, index) => {
const isSelected = selectedEntry && issue.ID === selectedEntry.ID;
                  

  return (
   <tr
        key={issue.ID || index}
        className={`transition-colors duration-200 ${
          isSelected ? "bg-yellow-200" : "hover:bg-gray-50"
        }`}
      >
      <td className="p-2 w-4 text-center"></td>
      <td className="p-2">{index + 1 + (pageNumber - 1) * pageSize}</td>

      {/* <td className="p-2">{index + 1}</td> */}
      <td className="p-2">{issue.NumberFormat}</td>
      <td className="p-2">
        {issue.IssueDate
          ? new Date(issue.IssueDate).toLocaleDateString()
          : "N/A"}
      </td>
      <td className="p-2">{issue.ContractorEmployee}</td>
       <td className="p-2">{issue.ContractorName}</td> 
       <td className="p-2">{issue.ContractorAddress}</td>
<td className="p-2 font-semibold">
  {issue.IssuedItems && issue.IssuedItems.length > 0 &&
    issue.IssuedItems.every(item => item.Quantity === item.QuantityReturned)
      ? <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">Completed</span>
      : <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">Pending</span>}
</td>         

      <td className="p-2 text-right space-x-2">
         <button
           onClick={() => handleThermalPrint(issue)}
           className="text-green-600 hover:text-green-800 p-1 cursor-pointer" >
            <FaPrint />
          </button>
        <button
          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium transition-colors mr-2 cursor-pointer"
          onClick={() => {
            setViewEntry(issue);
            setViewModalOpen(true);
          }}
        >
          View
        </button>
         <button
    className={`px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
      issue.IssuedItems && issue.IssuedItems.length > 0 &&
      issue.IssuedItems.every(item => item.Quantity === item.QuantityReturned)
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700 text-white"
    }`}
    disabled={
      issue.IssuedItems && issue.IssuedItems.length > 0 &&
      issue.IssuedItems.every(item => item.Quantity === item.QuantityReturned)
    }
    onClick={() => handleReturnClick(issue)}
  >
    Return
  </button>
      </td>
    </tr>
  );
})}

               </tbody>
             </table>
   <div className="flex items-center gap-4 justify-end mt-4">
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

           </div>
         )}

         {/* Table 2: Return Details */}
         {showReturnDetails && selectedEntry && (
           <>
             <h2 className="text-xl font-bold mb-4 mt-4">
               Return Details for:{" "}
               <span className="text-blue-700">
                 {selectedEntry.ContractorEmployee}
               </span>
             </h2>

             <div className="overflow-x-auto">
               <table className="w-full text-sm">
                 <thead className="bg-blue-50">
                   <tr>
                     <th className="p-2 text-left">
                       <b>Item</b>
                     </th>
                     <th className="p-2 text-left">
                       <b>Issued</b>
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
                   {(selectedEntry.IssuedItems || []).map((item, idx) => (
                     <tr key={item.ID} className="border-b border-gray-200">
                       <td className="p-2">{item.ItemName}</td>
                       <td className="p-2">{item.Quantity}</td>
                                               <td className="p-2">
                          <input
                            type="number"
                            value={item.QuantityReturned ?? 0}
                            readOnly
                            className="w-24 rounded border border-gray-300 px-2 py-1 bg-gray-100"
                          />
                         
                        </td>
                     <td className="p-2">
  <input
    type="number"
    value={editableBalances[idx]}
    onChange={(e) => handleBalanceChange(idx, e.target.value)}
    min="0"
    max={(item.Quantity ?? 0) - (item.QuantityReturned ?? 0)}
    className="w-24 rounded border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  />
</td>
                     </tr>
                   ))}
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
                  className={`px-6 py-2 rounded-lg font-bold transition-colors cursor-pointer ${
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
                    "Save Return Details"
                  )}
                </button>

             </div>

              
           </>
         )}
       </div>
       {viewModalOpen && viewEntry && (
         <div className="fixed inset-0 z-50 flex items-center 
justify-center backdrop-blur bg-opacity-40">
           <div className="bg-white rounded-2xl shadow-2xl w-full 
max-w-lg p-0 relative border border-blue-200">
             <div className="bg-blue-600 rounded-t-2xl px-6 py-4 flex 
items-center justify-between">
               <h2 className="text-xl font-bold text-white">
                 Issue Entry Details
               </h2>
               <button
                 className="text-white text-2xl font-bold 
hover:text-blue-200 transition-colors focus:outline-none cursor-pointer"
                 onClick={() => setViewModalOpen(false)}
                 aria-label="Close"
               >
                 &times;
               </button>
             </div>
             <div className="px-6 py-5">
               <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                 <div>
                   <span className="font-semibold 
text-gray-700">Number:</span>{" "}
                   <span className="text-gray-900">
                     {viewEntry.NumberFormat}
                   </span>
                 </div>
                 <div>
                   <span className="font-semibold 
text-gray-700">Date:</span>{" "}
                   <span className="text-gray-900">
                     {viewEntry.IssueDate
                       ? new Date(viewEntry.IssueDate).toLocaleDateString()
                       : ""}
                   </span>
                 </div>
                 <div className="md:col-span-2">
                   <span className="font-semibold text-gray-700">
                     Contractor Employee:
                   </span>{" "}
                   <span className="text-gray-900">
                     {viewEntry.ContractorEmployee}
                   </span>
                 </div>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm border 
border-gray-200 rounded-lg overflow-hidden">
                   <thead className="bg-blue-100">
                     <tr>
                       <th className="p-2 text-left font-semibold 
text-blue-700">
                         Item
                       </th>
                       <th className="p-2 text-left font-semibold 
text-blue-700">
                         Issued
                       </th>
                       <th className="p-2 text-left font-semibold 
text-blue-700">
                         Returned
                       </th>
                       <th className="p-2 text-left font-semibold 
text-blue-700">
                         Balance
                       </th>
                     </tr>
                   </thead>
                   <tbody>
                     {(viewEntry.IssuedItems || []).map((item, idx) => (
                       <tr
                         key={idx}
                         className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
                       >
                         <td className="p-2 text-gray-800">{item.ItemName}</td>
                         <td className="p-2 text-gray-800">{item.Quantity}</td>
                         <td className="p-2 text-gray-800">
                           {item.QuantityReturned ?? 0}
                         </td>
                         <td className="p-2 text-gray-800">
                           {(item.Quantity ?? 0) - 
(item.QuantityReturned ?? 0)}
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
        {/* Thermal Print Modal */}
        {showPrintModal && issueToPrint && (
  <ReturnSlipPrinter
    issueData={issueToPrint} 
    onClose={handleClosePrintModal}
    currentUser={user}
    slipType="Return Issue Slip"
    companyName="Wonderla Holiday Limited"
    selectedBranch={selectedBranchId}
  />
)}

     </div>
   );
}