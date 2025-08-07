"use client";
import React, { useState, useEffect, useContext } from "react";
import { UserContext } from "@/app/context/UserContext";
import { APIURL } from "@/config/config";
import toast from "react-hot-toast";
import { refreshUserRights } from "@/app/utils/permissionUtils";
import axios from 'axios';
import Axioscall from "@/app/Service/Axioscall";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

export default function ManageAccessRightsDialog({
  open,
  onClose,
  selectedUser,
  userRights = [],
}) {
  const [allPages, setAllPages] = useState([]);
  const [localRights, setLocalRights] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState('');
  const [selectedPageRights, setSelectedPageRights] = useState({ IsView: 0, IsEdit: 0, IsDelete: 0 });
  const [saving, setSaving] = useState(false);
  const [changedRights, setChangedRights] = useState({}); // { [PageId]: { ...rights } }
  const [branches, setBranches] = useState([]);
  const [selectedBranches, setSelectedBranches] = useState([]); // store checked branch IDs
  const [selectedBranchAuto, setSelectedBranchAuto] = useState(null); // for Autocomplete selection
  const [locations, setLocations] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [userBranchMappingFromApi, setUserBranchMappingFromApi] = useState([]);
  const [displayedLocations, setDisplayedLocations] = useState([]);
  const [userLocationsFromApi, setUserLocationsFromApi] = useState([]);
  const [loading, setLoading] = useState(false);// for loading


  const { branches: contextBranches, selectedBranch: contextSelectedBranch } =
    useContext(UserContext);
  const branchObj = contextBranches.find(
    (b) => b.code === contextSelectedBranch
  );
  const currentBranchId = branchObj ? branchObj.id : null;

   const fetchUserLocations = () => {
    const userId = selectedUser?.raw?.ID || selectedUser?.ID;
    if (userId) {
      console.log('Requesting GetAllLocationWithUserId for userId:', userId);
      Axioscall("GET", `GetAllLocationWithUserId`, { UserID: userId })
        .then(res => {
          const locations = Array.isArray(res.data) ? res.data : (res.data?.data || []);
          setUserLocationsFromApi(locations);
          const uniqueLocations = locations.filter((loc, idx, arr) =>
            !!loc.LocationName &&
            arr.findIndex(l => l.LocationName === loc.LocationName) === idx
          );
          setDisplayedLocations(uniqueLocations);
        })
        .catch(() => {
          setUserLocationsFromApi([]);
          setDisplayedLocations([]);
        });
    }
  };
   useEffect(() => {
    if (open && selectedUser) {
      fetchUserLocations();
    }
  }, [open, selectedUser]);

  const handleClose = () => {
    fetchUserLocations(); // call again on close
    onClose(); // close the dialog
  };

  // Fetch all pages and user rights
  useEffect(() => {
    if (open && selectedUser) {
      setLoading(true);
      Axioscall("GET", `GetAllPages`)
        .then(async res => {
          const pages = res.data?.data || [];
          const userId = selectedUser?.raw?.ID || selectedUser?.ID;
          let userRights = [];
          try {
            console.log('Calling GetUserRights with UserID:', userId);
            const rightsRes = await Axioscall("GET", `GetUserRights`, { UserID: userId });
            userRights = rightsRes.data?.data || [];
            console.log('GetUserRights API response:', rightsRes);
          } catch (err) {
            userRights = [];
          }
          setAllPages(pages);
          setLocalRights(userRights);
          setSelectedPageId('');
          setSelectedPageRights({ IsView: 0, IsEdit: 0, IsDelete: 0 });
          setChangedRights({});
        })
        .catch(() => {
          setAllPages([]);
          setLocalRights([]);
          setSelectedPageId('');
          setSelectedPageRights({ IsView: 0, IsEdit: 0, IsDelete: 0 });
          setChangedRights({});
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open, selectedUser]);

  // Fetch branches when dialog opens
  useEffect(() => {
    if (open) {
      Axioscall("GET", `GetAllBranches`)
        .then(res => {
          let branchesData = [];
          if (Array.isArray(res.data) && res.data.length > 0) {
            if (res.data[0]?.data && Array.isArray(res.data[0].data)) {
              branchesData = res.data[0].data;
            } else {
              branchesData = res.data;
            }
          } else if (res.data?.data && Array.isArray(res.data.data)) {
            branchesData = res.data.data;
          } else if (Array.isArray(res.data)) {
            branchesData = res.data;
          }
          setBranches(branchesData);
          // Pre-check branches based on selectedUser.UserBranchMapping
          const userBranchMapping = selectedUser?.raw?.UserBranchMapping || selectedUser?.UserBranchMapping || [];
          const mappedBranchIds = userBranchMapping.map(b => b.BranchID);
          setSelectedBranches(mappedBranchIds);
        })
        .catch(() => setBranches([]));
    }
  }, [open, selectedUser]);

  // Fetch locations when dialog opens
  useEffect(() => {
    if (open) {
      Axioscall("GET", `GetAllLocation`)
        .then(res => {
          let locationsData = [];
          if (Array.isArray(res.data?.data)) {
            locationsData = res.data.data;
          } else if (Array.isArray(res.data)) {
            locationsData = res.data;
          }
          setLocations(locationsData);
        })
        .catch(() => setLocations([]));
    }
  }, [open]);

  // When a page is selected, load its rights if present
  useEffect(() => {
    if (selectedPageId) {
      const right = localRights.find(r => r.PageId === selectedPageId) || { IsView: 0, IsEdit: 0, IsDelete: 0 };
      setSelectedPageRights({
        IsView: right.IsView || 0,
        IsEdit: right.IsEdit || 0,
        IsDelete: right.IsDelete || 0,
      });
    } else {
      setSelectedPageRights({ IsView: 0, IsEdit: 0, IsDelete: 0 });
    }
  }, [selectedPageId, localRights]);

  // Fetch fresh user data from GetAllUserDetailsWithUserId when dialog opens
  useEffect(() => {
    if (open && selectedUser) {
      const userId = selectedUser?.raw?.ID || selectedUser?.ID;
      if (userId) {
        console.log('Requesting GetAllLocationWithUserId for userId:', userId);
        Axioscall("GET", `GetAllLocationWithUserId`, { UserID: userId })
          .then(res => {
            const locations = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            setUserLocationsFromApi(locations);
            // Set displayedLocations to unique, non-empty LocationName objects
            const uniqueLocations = locations.filter((loc, idx, arr) =>
              !!loc.LocationName &&
              arr.findIndex(l => l.LocationName === loc.LocationName) === idx
            );
            setDisplayedLocations(uniqueLocations);
          })
          .catch(() => {
            setUserLocationsFromApi([]);
            setDisplayedLocations([]);
          });
      }
    }
  }, [open, selectedUser]);

  useEffect(() => {
    console.log('useEffect for fetching user details ran. open:', open, 'selectedUser:', selectedUser);
    if (open && selectedUser) {
      const userId = selectedUser?.raw?.ID || selectedUser?.ID;
      if (userId) {
        Axioscall("GET", `GetAllUserDetailsWithUserId`, { UserID: userId })
          .then(res => {
            console.log('GetAllUserDetailsWithUserId response (on modal open):', res.data);
            const userData = Array.isArray(res.data?.data) ? res.data.data[0] : res.data?.data || res.data;
            setUserBranchMappingFromApi(userData?.UserBranchMapping || []);
          })
          .catch(() => setUserBranchMappingFromApi([]));
      }
    }
  }, [open, selectedUser]);

  // Handle branch checkbox toggle
  const handleBranchToggle = (branchId) => {
    setSelectedBranches(prev => {
      const newBranches = prev.includes(branchId)
        ? prev.filter(id => id !== branchId)
        : [...prev, branchId];
      // If all are unchecked, clear the Autocomplete selection
      if (newBranches.length === 0) setSelectedBranchAuto(null);
      return newBranches;
    });
  };

  const handleDeleteLocation = (locId) => {
    setSelectedLocations(prev => prev.filter(loc => loc.ID !== locId));
  };

  const handlePageChange = (e) => {
    setSelectedPageId(e.target.value);
  };

  const handleRightChange = (key) => {
    setSelectedPageRights(prev => ({ ...prev, [key]: prev[key] === 1 ? 0 : 1 }));
  };

  const handleSaveSelected = async () => {
    if (!selectedPageId) return;
    setSaving(true);
    try {
      const userId = selectedUser?.raw?.ID || selectedUser?.ID;
      const existing = localRights.find(r => r.PageId === selectedPageId);
      const page = allPages.find(p => p.ID === selectedPageId);
      const payload = {
        UserID: userId,
        ID: existing?.ID || 0,
        PageID: selectedPageId,
        ISEdit: selectedPageRights.IsEdit,
        IsDelete: selectedPageRights.IsDelete,
        IsView: selectedPageRights.IsView,
      };
      await Axioscall("POST", `InsertUserRight`, payload);
      
      // Refresh user rights from API to get the latest data
      try {
        const rightsRes = await Axioscall("GET", `GetUserRights`, { UserID: userId });
        const updatedRights = rightsRes.data?.data || [];
        setLocalRights(updatedRights);
      } catch (err) {
        console.error('Failed to refresh user rights:', err);
        // Fallback to local update if API refresh fails
        let updated = false;
        const newRights = localRights.map(r => {
          if (r.PageId === selectedPageId) {
            updated = true;
            return { ...r, ...selectedPageRights, Name: r.Name, PageId: r.PageId };
          }
          return r;
        });
        if (!updated && page) {
          newRights.push({
            PageId: selectedPageId,
            Name: page.Name,
            ...selectedPageRights,
            ID: payload.ID,
          });
        }
        setLocalRights(newRights);
      }
      
      setSelectedPageId('');
      setSelectedPageRights({ IsView: 0, IsEdit: 0, IsDelete: 0 });
      toast.success('User right saved!', { duration: 2000 });
    } catch (error) {
      toast.error('Failed to save user right', { duration: 2000 });
    } finally {
      setSaving(false);
    }
  };

  // Table right change
  const handleTableRightChange = (pageId, key) => {
    setLocalRights(prev =>
      prev.map(r =>
        r.PageID === pageId
          ? { ...r, [key]: r[key] === 1 ? 0 : 1 }
          : r
      )
    );
    setChangedRights(prev => ({
      ...prev,
      [pageId]: { ...(prev[pageId] || {}), [key]: !(prev[pageId]?.[key]) }
    }));
  };

  const handleDeleteBranch = async (branch, selectedUser, selectedBranchAuto, setSelectedBranches, setSelectedBranchAuto, userBranchMappingFromApi, setUserBranchMappingFromApi) => {

    const branchId = branch.BranchID || branch.ID;
    const userId = selectedUser?.raw?.ID || selectedUser?.ID;

    // Optimistically update UI
    setSelectedBranches(prev => prev.filter(id => id !== branchId));
    if (selectedBranchAuto && (selectedBranchAuto.BranchID || selectedBranchAuto.ID) === branchId) {
      setSelectedBranchAuto(null);
    }

    // Check if mapping existed
    const isExistingMapping = userBranchMappingFromApi.some(mapping => mapping.BranchID === branchId);


    try {

      await Axioscall("POST", `DeleteUserBranchMapping`, { UserId: userId, BranchID: branchId });
      toast.success(`Branch "${branch.BranchName}" removed successfully`);

      // Re-fetch mappings
      const res = await Axioscall("GET", `GetAllUserDetailsWithUserId`, { UserID: userId });
      const user = Array.isArray(res.data) ? res.data[0] : res.data;
      setUserBranchMappingFromApi(user?.UserBranchMapping || []);
    } catch (error) {
      toast.error('Failed to delete branch mapping');
      console.error(error);
    }

  };

  const handleDeleteLocation1 = async (loc) => {
    const userId = selectedUser?.raw?.ID || selectedUser?.ID;
    const locationId = loc?.LocationId; // ✅ Corrected key

    if (!locationId) {
      toast.error("Missing Location ID");
      return;
    }

    // Optimistically update UI
    setSelectedLocations(prev => prev.filter(l => l.LocationId !== locationId));
    setDisplayedLocations(prev => prev.filter(l => l.LocationId !== locationId));

    try {
      await Axioscall("POST", "DeleteUserLocationMapping", {
        UserId: userId,
        LocationID: locationId, // ✅ Correct payload
      });

      toast.success(`Location "${loc.LocationName}" removed successfully`);
    } catch (error) {
      console.error("Delete location failed:", error);
      toast.error("Failed to delete location");
    }
  };


const handleSaveTableRow = async (pageId) => {
  setSaving(true);
  try {
    const userId = selectedUser?.raw?.ID || selectedUser?.ID;

    const right = localRights.find(r => Number(r.PageID || r.PageId) === Number(pageId));

    if (!right) {
      toast.error("Right not found for page.");
      setSaving(false);
      return;
    }

    const payload = {
      UserID: userId,
      ID: right?.ID || 0,
      PageID: pageId,
      ISEdit: right.IsEdit,
      IsDelete: right.IsDelete,
      IsView: right.IsView,
    };

    console.log("Saving rights for pageId:", pageId, right);
    console.log("Payload being sent:", payload);

    const res = await Axioscall("POST", `InsertUserRight`, payload);

    console.log("InsertUserRight response:", res);

    // Fetch latest rights
    const rightsRes = await Axioscall("GET", `GetUserRights`, { UserID: userId });
    const updatedRights = rightsRes.data?.data || [];
    setLocalRights(
      updatedRights.map(r => ({
        ...r,
        PageID: r.PageID || r.PageId,
      }))
    );

    toast.success('User right updated!', { duration: 2000 });

    setChangedRights(prev => {
      const newChanged = { ...prev };
      delete newChanged[pageId];
      return newChanged;
    });
  } catch (error) {
    console.error("Error in InsertUserRight:", error);
    toast.error('Failed to update user right', { duration: 2000 });
  } finally {
    setSaving(false);
  }
};



  // const handleSaveTableRow = async (pageId) => {
  //   setSaving(true);
  //   try {
  //     const userId = selectedUser?.raw?.ID || selectedUser?.ID;
  //     const right = localRights.find(r => r.PageId === pageId);
  //     const payload = {
  //       UserID: userId,
  //       ID: right?.ID || 0,
  //       PageID: pageId,
  //       ISEdit: right.IsEdit,
  //       IsDelete: right.IsDelete,
  //       IsView: right.IsView,
  //     };
  //     await Axioscall("POST", `InsertUserRight`, payload);
      
  //     // Refresh user rights from API to get the latest data
  //     try {
  //       const rightsRes = await Axioscall("GET", `GetUserRights`, { UserID: userId });
  //       const updatedRights = rightsRes.data?.data || [];
  //       setLocalRights(updatedRights);
  //     } catch (err) {
  //       console.error('Failed to refresh user rights:', err);
  //     }
      
  //     toast.success('User right updated!', { duration: 2000 });
  //     setChangedRights(prev => {
  //       const newChanged = { ...prev };
  //       delete newChanged[pageId];
  //       return newChanged;
  //     });
  //   } catch (error) {
  //     toast.error('Failed to update user right', { duration: 2000 });
  //   } finally {
  //     setSaving(false);
  //   }
  // };

  // Add handler for chip click
  const handleSavedLocationClick = (locName) => {
    toast.info(`Location: ${locName}`);
  };
  // Add handler for chip delete (removes from UI only)
  const [hiddenSavedLocations, setHiddenSavedLocations] = useState([]);
  const handleDeleteSavedLocation = (locName) => {
    setHiddenSavedLocations(prev => [...prev, locName]);
  };

  // Handler to remove a chip
  const handleDeleteLocationChip = (locName) => {
    setDisplayedLocations(prev => prev.filter(loc => loc.LocationName !== locName));
  };

  // Helper functions
  const getBranchId = branch => branch.BranchID || branch.ID;
  const getLocationId = loc => loc.LocationId || loc.LocationID || loc.ID;

  // Refactored: Save Branches handler
  const handleSaveBranches = async () => {
    console.log(handleSaveBranches, 'handleSaveBranches');

    if (saving) return;
    setSaving(true);
    const userId = selectedUser?.raw?.ID || selectedUser?.ID;
    if (!userId) {
      toast.error('User ID is missing!');
      setSaving(false);
      return;
    }
    try {
      // Get current mapped branch IDs
      const mappedBranchIds = userBranchMappingFromApi.map(b => b.BranchID);
      // Compare arrays (order-insensitive)
      const isSame = mappedBranchIds.length === selectedBranches.length &&
        mappedBranchIds.every(id => selectedBranches.includes(id));
      if (isSame) {
        toast.info('No changes to save.');
        setSaving(false);
        return;
      }
      // Send BranchID as an array
      const branchPayload = {
        Id: 0,
        UserID: userId,
        BranchID: Array.isArray(selectedBranches) ? selectedBranches : [selectedBranches],
      };
      await Axioscall("POST", `InsertOrUpdateBranch`, branchPayload);
      // Refetch the latest mappings after insert/update
      const res = await Axioscall("GET", `GetAllUserDetailsWithUserId`, { UserID: userId });
      const user = Array.isArray(res.data) ? res.data[0] : res.data;
      setUserBranchMappingFromApi(user?.UserBranchMapping || []);
      toast.success('Branches updated successfully!', { duration: 2000 });
    } catch (error) {
      console.error('Error response:', error?.response?.data || error);
      toast.error('Failed to update branches', { duration: 2000 });
    } finally {
      setSaving(false);
    }
  };

  // Replace the return with a Tailwind-based modal/dialog
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur	 bg-opacity-40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl relative animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-t-2xl px-6 py-4 flex flex-col items-center relative">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 17a2 2 0 0 0 2-2V7a2 2 0 0 0-4 0v8a2 2 0 0 0 2 2z" /><circle cx="12" cy="12" r="10" /></svg>
            <span className="text-lg font-bold">Manage Access Rights</span>
          </div>
          <div className="text-sm opacity-90">{selectedUser?.fullName}</div>
          <button  onClick={handleClose} className="absolute top-3 right-3 text-white hover:text-yellow-300 text-xl">&times;</button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {/* Branches selection UI */}
          <div className="mb-4">
            <div className="font-semibold mb-1">Select Branches</div>
            {/* Branch Autocomplete */}
            <div className="flex gap-2 mb-2">
              <select
                className="border rounded px-3 py-2 w-full"
                value={selectedBranchAuto?.BranchID || selectedBranchAuto?.ID || ""}
                onChange={e => {
                  const val = e.target.value;
                  const branch = branches.find(b => (b.BranchID || b.ID) == val);
                  setSelectedBranchAuto(branch || null);
                  if (branch) {
                    const branchId = branch.BranchID || branch.ID;
                    setSelectedBranches(prev => prev.includes(branchId) ? prev : [...prev, branchId]);
                  }
                }}
              >
                <option value="">Select Branch</option>
                {branches.filter(branch => !selectedBranches.includes(branch.BranchID || branch.ID)).map(branch => (
                  <option key={branch.BranchID || branch.ID} value={branch.BranchID || branch.ID}>{branch.BranchName}</option>
                ))}
              </select>
            </div>
            {/* Show selected branches as chips */}
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedBranches.length > 0 && branches.filter(branch => selectedBranches.includes(branch.BranchID || branch.ID)).map(branch => (
                <span key={branch.BranchID || branch.ID} className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full flex items-center gap-1">
                  {branch.BranchName}
                  <button
                    onClick={() =>

                      handleDeleteBranch(
                        branch,
                        selectedUser,
                        selectedBranchAuto,
                        setSelectedBranches,
                        setSelectedBranchAuto,
                        userBranchMappingFromApi,
                        setUserBranchMappingFromApi
                      )
                    }
                    className="ml-1 text-xs hover:text-red-500"
                  >
                    &times;
                  </button>

                </span>
              ))}
            </div>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded mb-2 disabled:opacity-60"
              onClick={handleSaveBranches}
              disabled={saving}
            >
              Save Branch
            </button>
          </div>
          {/* Locations selection UI */}
          <div className="mb-4">
            <div className="font-semibold mb-1">Select Locations</div>
            <div className="flex gap-2 mb-2">
              <select
                className="border rounded px-3 py-2 w-full"
                value={selectedLocations.length > 0 ? selectedLocations[selectedLocations.length - 1]?.ID : ""}
                onChange={e => {
                  const val = e.target.value;
                  const loc = locations.find(l => l.ID == val);
                  if (loc && !selectedLocations.some(l => l.ID === loc.ID)) {
                    setSelectedLocations(prev => [...prev, loc]);
                  }
                }}
              >
                <option value="">Select Location</option>
                {locations
                  .filter(loc =>
                    selectedBranches.includes(loc.BranchID || loc.BranchId || loc.branchId) &&
                    !selectedLocations.some(l => l.ID === loc.ID)
                  )
                  .map(loc => (
                    <option key={loc.ID} value={loc.ID}>{loc.LocationName}</option>
                  ))}
              </select>
            </div>
            {/* Show selected locations as chips */}
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedLocations.map(loc => (
                <span key={loc.ID} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center gap-1 border border-blue-300">
                  {loc.LocationName}
                  <button onClick={() => setSelectedLocations(prev => prev.filter(l => l.ID !== loc.ID))} className="ml-1 text-xs hover:text-red-500">&times;</button>
                </span>
              ))}
            </div>
            {/* Show saved locations as chips from userLocationsFromApi, allow deletion */}
            <div className="text-xs font-semibold mb-1">Saved Locations</div>
            <div className="flex flex-wrap gap-2 mb-2">
              {displayedLocations.map((loc, idx) => (
                <span key={loc.LocationName + idx} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full flex items-center gap-1 border border-gray-300">
                  {loc.LocationName}

                  <button onClick={() =>
                    handleDeleteLocation1(loc)} className="ml-1 text-xs hover:text-red-500">&times;</button>
                </span>
              ))}
            </div>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded mb-2 disabled:opacity-60"
              onClick={async () => {
                if (saving) return;
                setSaving(true);
                const userId = selectedUser?.raw?.ID || selectedUser?.ID;
                if (!userId || selectedBranches.length === 0 || selectedLocations.length === 0) {
                  toast.error('User, branch, or locations missing!');
                  setSaving(false);
                  return;
                }
                const branchesArray = Array.isArray(selectedBranches) ? selectedBranches : [selectedBranches];
                const locationsArray = Array.isArray(selectedLocations) ? selectedLocations : [selectedLocations];
                const locationPayload = {
                  Id: 0,
                  UserID: userId,
                  BranchID: currentBranchId, // Make sure branchId is defined!
                  LocationID: locationsArray.map(getLocationId),
                };
                console.log("locationPayload:", locationPayload);

                try {
                  await Axioscall("POST",`InsertOrUpdateUserLocation`, locationPayload);
                  toast.success('Locations updated successfully!', { duration: 2000 });
                } catch (error) {
                  console.log("Failed to update locations error:", error.response);
                  toast.error('Failed to update locations', { duration: 2000 });
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
            >
              Save Location
            </button>
          </div>
          {/* Page Rights Selection */}
          <div className="mb-4">
            <div className="font-semibold mb-1">Add Page Rights</div>
            {/* Debug logs for dropdown filtering */}
            {console.log('allPages:', allPages)}
            {console.log('localRights:', localRights)}
            <select
              className="border rounded px-3 py-2 w-full mb-2"
              value={selectedPageId}
              onChange={e => setSelectedPageId(e.target.value)}
            >
              <option value="">Select Page</option>
              {allPages
                .filter(page => !localRights.some(r => Number(r.PageID) === Number(page.ID)))
                .map(page => (
                  <option key={page.ID} value={page.ID}>{page.Name}</option>
                ))}
            </select>
            {selectedPageId && (
              <div className="flex items-center gap-4 mb-2">
                <span className="min-w-[120px] font-medium">{allPages.find(p => p.ID === selectedPageId)?.Name}</span>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={selectedPageRights.IsView === 1} onChange={() => handleRightChange('IsView')} className="accent-blue-600" /> View
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={selectedPageRights.IsEdit === 1} onChange={() => handleRightChange('IsEdit')} className="accent-blue-600" /> Edit
                </label>
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={selectedPageRights.IsDelete === 1} onChange={() => handleRightChange('IsDelete')} className="accent-blue-600" /> Delete
                </label>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded disabled:opacity-60"
                  onClick={handleSaveSelected}
                  disabled={saving}
                  type="button"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </div>
          {/* Saved Rights Table */}
          <div className="mb-4">
            <div className="font-semibold mb-1">Saved Rights</div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <WonderlaLoader />
                </div>
              ) : (
                <table className="min-w-full text-sm border border-gray-200 rounded-lg">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="py-2 px-3 text-left">Page</th>
                      <th className="py-2 px-3 text-center">View</th>
                      <th className="py-2 px-3 text-center">Edit</th>
                      <th className="py-2 px-3 text-center">Delete</th>
                      <th className="py-2 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(localRights || []).map((right, idx) => (
                      <tr key={right.PageID + '-' + idx} className="border-b border-gray-100">
                        <td className="py-2 px-3">{right.Name}</td>
                        <td className="py-2 px-3 text-center">
                          <input type="checkbox" checked={right.IsView === 1} onChange={() => handleTableRightChange(right.PageID, 'IsView')} className="accent-blue-600" />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <input type="checkbox" checked={right.IsEdit === 1} onChange={() => handleTableRightChange(right.PageID, 'IsEdit')} className="accent-blue-600" />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <input type="checkbox" checked={right.IsDelete === 1} onChange={() => handleTableRightChange(right.PageID, 'IsDelete')} className="accent-blue-600" />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold px-3 py-1 rounded disabled:opacity-60"
                            onClick={() => handleSaveTableRow(right.PageID)}
                            disabled={saving}
                            type="button"
                          >
                            {saving ? 'Saving...' : 'Save'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
        <div className="flex justify-end p-4 border-t border-gray-200 rounded-b-2xl">
          <button
            className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
             onClick={handleClose}
            type="button"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
