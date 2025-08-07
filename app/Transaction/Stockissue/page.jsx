"use client";
import React, { useState, useEffect, useContext } from "react";
import { FaTrash } from "react-icons/fa";
import { UserContext } from "../../context/UserContext";
import StockIssueList from "./Components/StockIssueList";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import toast from "react-hot-toast";
import Axioscall from "@/app/Service/Axioscall";

export default function WonderlaStockIssueForm() {
  const { branches, selectedBranch, selectedLocation, user } =
    useContext(UserContext);

  const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchName = selectedBranchObj ? selectedBranchObj.name : "";
  const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
  const [remarks, setRemarks] = useState("");
  const [date, setDate] = useState("");
  const [contractor, setContractor] = useState(null);
  const [contractorEmployee, setContractorEmployee] = useState("");

  const [isRemarksModalOpen, setIsRemarksModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState({
    itemId: null,
    quantity: "",
  });

  const [validated, setvalidated] = useState(false); //for validation
  const [items, setItems] = useState([]);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [contractors, setContractors] = useState([]);
  const [itemList, setItemList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contractorsLoading, setContractorsLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false); // no longer used for skeleton
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // For custom select search
  const [contractorSearch, setContractorSearch] = useState("");
  const [contractorDropdownOpen, setContractorDropdownOpen] = useState(false);
  const [itemSearch, setItemSearch] = useState("");
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);
  const { isValid } = useContext(UserContext); // for validation

  const [availableQuantity, setAvailableQuantity] = useState(null);

  useEffect(() => {
    const fetchAvailableQuantity = async () => {
      if (currentItem.itemId?.ID) {
        try {
          const res = await Axioscall(
            "GET",
            `GetAllExistingQuantityInStock?ItemID=${currentItem.itemId.ID}`
          );
          console.log(res, " res resr");

          setAvailableQuantity(res.data?.data?.ExistingQuantity ?? null);
        } catch (error) {
          console.error("Failed to fetch quantity:", error.message);
          setAvailableQuantity(null);
        }
      } else {
        setAvailableQuantity(null);
      }
    };

    fetchAvailableQuantity();
  }, [currentItem.itemId]);

  // Page loading effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setPageLoading(false);
    }, 1000); // Show skeleton for 1 second

    return () => clearTimeout(timer);
  }, []);

  // Fetch contractors when selectedBranch changes
  useEffect(() => {
    const fetchContractors = async () => {
      setContractorsLoading(true);
      setLoading(true);
      try {
        const selectedBranchObj = branches.find(
          (b) => b.code === selectedBranch
        );
        const branchId = selectedBranchObj?.id;
        const res = await Axioscall("GET", `GetAllContractors`);
        if (res.data && res.data.data && Array.isArray(res.data.data)) {
          let filteredContractors = res.data.data;
          if (branchId) {
            filteredContractors = res.data.data.filter(
              (contractor) => contractor.BranchID === branchId
            );
          }
          // Filter out inactive contractors (Status === 2)
          filteredContractors = filteredContractors.filter(
            (contractor) => contractor.Status !== 2
          );
          setContractors(filteredContractors);
        } else {
          setContractors([]);
        }
      } catch (error) {
        setContractors([]);
      } finally {
        setContractorsLoading(false);
      }
    };
    fetchContractors();
  }, [selectedBranch, branches]);

  // Fetch items when selectedBranch changes
  useEffect(() => {
    const fetchStockItems = async () => {
      setItemsLoading(true);
      setLoading(true);
      try {
        const res = await Axioscall("GET", `GetAllStock`,{ BranchID: selectedBranchId });
        // Flatten all StockEntryItemS arrays and deduplicate by ItemID
        const allItems = (res.data.data || []).flatMap(
          (entry) => entry.StockEntryItemS || []
        );
        const uniqueItemsMap = {};
        allItems.forEach((item) => {
          if (!uniqueItemsMap[item.ItemID]) {
            uniqueItemsMap[item.ItemID] = {
              ID: item.ItemID,
              ItemName: item.ItemName,
            };
          }
        });
        const uniqueItems = Object.values(uniqueItemsMap);
        setItemList(uniqueItems);
      } catch (error) {
        setItemList([]);
      } finally {
        setItemsLoading(false);
        setLoading(false);
      }
    };
    fetchStockItems();
  }, [selectedBranch, branches]);

  // Set loading to false only when both contractors and items are loaded
  useEffect(() => {
    if (!contractorsLoading && !itemsLoading) {
      setLoading(false);
    }
  }, [contractorsLoading, itemsLoading]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
  }, []);

  const handleAddItem = () => {
    if (!currentItem.itemId || !currentItem.quantity) return;
    if (
      availableQuantity !== null &&
      Number(currentItem.quantity) > availableQuantity
    ) {
      toast.error("Cannot add more than available quantity!");
      return;
    }
    const isDuplicate = items.some((i) => i.itemId === currentItem.itemId.ID);
    if (isDuplicate) {
      toast.error("Item already added.");
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        itemId: currentItem.itemId.ID,
        itemName: currentItem.itemId.ItemName,
        quantity: currentItem.quantity,
      },
    ]);
    setCurrentItem({ itemId: null, quantity: "" });
    setItemSearch("");
  };

  const confirmDelete = (index) => {
    setDeleteIndex(index);
  };

  const handleConfirmDelete = () => {
    const updatedItems = items.filter((_, i) => i !== deleteIndex);
    setItems(updatedItems);
    setDeleteIndex(null);
  };

  const handleCancelDelete = () => {
    setDeleteIndex(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast("Please add at least one item before submitting!");
      return;
    }
    const selectedBranchObj = branches.find((b) => b.code === selectedBranch);
    const payload = {
      ID: parseInt(0) || 0,
      ContractorId: parseInt(contractor?.ID) || 0,
      ContractorEmployee: contractorEmployee || "",
      Remarks: remarks || "",
      UserID: parseInt(user?.ID) || 0,
      BranchID: parseInt(selectedBranchObj?.id) || 0,
      Type: parseInt(1),
      Items: items.map((item) => ({
        Quantity: parseFloat(item.quantity) || 0.0,
        ItemID: parseInt(item.itemId) || 0,
      })),
    };
    try {
      const response = await Axioscall("POST", `IssueEntryItems`, payload);
      if (response.data) {
        toast.success("Stock issue submitted successfully!");
        setReloadTrigger((prev) => prev + 1);
        setRemarks("");
        setDate(new Date().toISOString().split("T")[0]);
        setContractor(null);
        setContractorSearch(""); // Clear the contractor search input
        setContractorEmployee("");
        setCurrentItem({ itemId: null, quantity: "" });
        setItemSearch(""); // Clear the item search input
        setItems([]);
        setvalidated(false);
      } else {
        toast.error("Submission failed - no response data");
      }
    } catch (err) {
      if (err.response?.data && Array.isArray(err.response.data)) {
        const errorMessages = err.response.data
          .map((error) => error.ErrorMessage)
          .join(", ");
        toast.error("Submission failed: " + errorMessages);
      } else {
        toast.error(
          "Submission failed: " + (err.response?.data?.message || err.message)
        );
      }
    }
  };
  // Filter contractors and items for custom select
  const filteredContractors = contractors.filter((c) =>
    c.Name?.toLowerCase().includes(contractorSearch.toLowerCase())
  );
  const filteredItems = itemList.filter((item) =>
    item.ItemName?.toLowerCase().includes(itemSearch.toLowerCase())
  );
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
            className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl"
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
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }
  if (!selectedLocation?.LocationName) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="text-xl font-bold text-red-600">
          You have no access
        </span>
      </div>
    );
  }

  return (
    <>
      <form 
      noValidate
      onSubmit={ (e) => isValid(e, handleSubmit, setvalidated)}>
        
          <div className="p-4 md:p-8 bg-gray-50 shadow-lg mt-8">
            <h1 className="text-3xl font-bold text-center mb-4">Stock Issue</h1>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <div>
              <p className="text-lg font-bold">
                Branch:{" "}
                <span className="text-blue-700">{selectedBranchName}</span>
              </p>
            </div>
            <div>
              <p className="text-lg font-bold">
                Location:{" "}
                <span className="text-blue-700">
                  {selectedLocation?.LocationName}
                </span>
              </p>
            </div>
           
          </div>

            {/* Contractor and Employee Details side by side, equal width/height */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {/* Contractor Combobox */}
              <div className="flex flex-col justify-end relative">
                <label className="block text-sm font-medium mb-2">
                  Select Contractor <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={contractorSearch}
                  onChange={(e) => {
                    setContractorSearch(e.target.value);
                    setContractor(null);
                    setContractorDropdownOpen(true);
                  }}
                  onFocus={() => {
                    setContractorSearch(contractor ? contractor.Name : "");
                    setContractorDropdownOpen(true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setContractorDropdownOpen(false), 100)
                  }
                  placeholder="Search or select contractor..."
                  required
                  className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  style={{ minHeight: "48px" }}
                  autoComplete="off"
                  onKeyDown={(e) => {
                    if (
                      e.key === "Backspace" &&
                      contractorSearch.length === 1
                    ) {
                      setContractor(null);
                    }
                  }}
                />
                {validated && !contractor && (
                  <p className="text-red-500 text-sm mt-1">
                    Please select the contractor
                  </p>
                )}
                {/* Dropdown list always below input */}
                {contractorDropdownOpen && contractorSearch && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {filteredContractors.length > 0 ? (
                      filteredContractors.map((c, index) => (
                        <div
                          key={c.ID || index}
                          className={`px-3 py-2 hover:bg-blue-100 cursor-pointer ${
                            contractor && contractor.ID === c.ID
                              ? "bg-blue-50"
                              : ""
                          }`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setContractor(c);
                            setContractorSearch(c.Name);
                            setContractorDropdownOpen(false);
                          }}
                        >
                          {c.Name}
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-gray-500">
                        No contractors found
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Contractor Employee Details */}
              <div className="flex flex-col justify-end">
                <label className="block text-sm font-medium mb-2">
                  Contractor Employee Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={contractorEmployee}
                  onChange={(e) => setContractorEmployee(e.target.value)}
                  rows={2}
                  required
                  className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  style={{ minHeight: "48px", maxHeight: "48px" }}
                />
                {validated && !contractorEmployee && (
                  <p className="text-red-500 text-sm mt-1">
                    Enter Contractor Details
                  </p>
                )}
              </div>
            </div>

          <hr className="my-6 border-gray-300" />

          <h2 className="text-xl font-bold mb-4">
            Add Items ({items.length} items added)
          </h2>

            <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
              {/* Item Combobox */}
              <div className="sm:col-span-3 relative flex flex-col justify-end">
                <label className="block text-sm font-medium mb-2">
                  Select Item <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={itemSearch}
                  onChange={(e) => {
                    setItemSearch(e.target.value);
                    setCurrentItem({ ...currentItem, itemId: null });
                    setItemDropdownOpen(true);
                  }}
                  onFocus={() => {
                    setItemSearch(
                      currentItem.itemId ? currentItem.itemId.ItemName : ""
                    );
                    setItemDropdownOpen(true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setItemDropdownOpen(false), 100)
                  }
                  placeholder="Search or select item..."
                  className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  style={{ minHeight: "48px" }}
                  autoComplete="off"
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && itemSearch.length === 1) {
                      setCurrentItem({ ...currentItem, itemId: null });
                    }
                  }}
                />
                {/* Dropdown list always below input */}
                {itemDropdownOpen && itemSearch && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                    {filteredItems.length > 0 ? (
                      filteredItems.map((item, index) => (
                        <div
                          key={item.ID || index}
                          className={`px-3 py-2 hover:bg-blue-100 cursor-pointer ${
                            currentItem.itemId &&
                            currentItem.itemId.ID === item.ID
                              ? "bg-blue-50"
                              : ""
                          }`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setCurrentItem({ ...currentItem, itemId: item });
                            setItemSearch(item.ItemName);
                            setItemDropdownOpen(false);
                          }}
                        >
                          {item.ItemName}
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-gray-500">
                        No items found
                      </div>
                    )}
                  </div>
                )}
               {validated && !currentItem.itemId && items.length === 0 && (
               <p className="text-red-500 text-sm mt-1">
                Please select an item.
                </p>
                )}
              </div>

              <div className="sm:col-span-1">
                <label className="block text-sm font-medium mb-2">
  Quantity 
  {typeof availableQuantity !== "undefined" && (
    <span className="text-xs text-gray-500 ml-2">
      (Available: {availableQuantity ?? "0"})
    </span>
  )}
</label>

              {/* <label className="block text-sm font-medium mb-2">
                  Quantity
                  {typeof availableQuantity !== "undefined" && (
                    <span className="text-xs text-gray-500 ml-2">
                      (available: {"eg: 20"})
                    </span>
                  )}
                </label> */}
                <input
                  type="number"
                  value={currentItem.quantity}
                  max={availableQuantity ?? undefined}
                  min={1}
                  onChange={(e) => {
                    let value = e.target.value;
                    if (availableQuantity !== null && Number(value) > availableQuantity) {
                      value = availableQuantity;
                      toast.error("Cannot enter more than available quantity!");
                    }
                    setCurrentItem({ ...currentItem, quantity: value });
                    if (validated && e.target.value) {
                      setvalidated(false);
                    }
                  }}
                  className="w-full h-12 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {validated && items.length === 0 && (
        <p className="text-red-500 text-sm mb-4">
           one item must be added.
        </p>
      )}
              </div>

            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={handleAddItem}
                disabled={
                  !currentItem.itemId ||
                  !currentItem.quantity ||
                  isNaN(Number(currentItem.quantity)) ||
                  Number(currentItem.quantity) <= 0
                }
                className={`w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors cursor-pointer
    ${
      !currentItem.itemId ||
      !currentItem.quantity ||
      isNaN(Number(currentItem.quantity)) ||
      Number(currentItem.quantity) <= 0
        ? "opacity-50 cursor-not-allowed"
        : ""
    }`}
              >
                Add Item
              </button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="p-2 text-left">
                      <b>Item</b>
                    </th>
                    <th className="p-2 text-left">
                      <b>Quantity</b>
                    </th>
                    <th className="p-2 text-right">
                      <b>Action</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-2">{item.itemName}</td>
                      <td className="p-2">{item.quantity}</td>
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          onClick={() => confirmDelete(index)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-between gap-4 mt-4">
            <button
              type="button"
              onClick={() => setIsRemarksModalOpen(true)}
              className="flex-1 border border-blue-600 text-blue-700 font-bold text-lg rounded-lg py-3 transition-colors hover:bg-blue-50"
            >
              {remarks ? "Edit Remarks" : "Add Remarks"}
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-lg py-3 transition-colors cursor-pointer"
            >
              Submit Stock Issue
            </button>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        {deleteIndex !== null && (
          <div className="fixed inset-0 backdrop-blur bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg bg-yellow font-bold mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete this item?
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCancelDelete}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Remarks Dialog */}
        {isRemarksModalOpen && (
          <div className="fixed inset-0 backdrop-blur bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-bold mb-4">Add Remarks</h3>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={4}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
              />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsRemarksModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setIsRemarksModalOpen(false)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
      <div className="p-4 md:p-8 bg-gray-50 shadow-lg mt-2">
        <StockIssueList
          reloadTrigger={reloadTrigger}
          selectedBranchId={selectedBranchId}
        />
      </div>
    </>
  );
}
