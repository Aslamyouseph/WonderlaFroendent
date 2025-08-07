'use client';
import React, { createContext, useState, useEffect } from 'react';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [branch, setBranch] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("");

  // Helper to set user and persist to localStorage
  const setUserAndPersist = (userObj) => {
    setUser(userObj);
    localStorage.setItem('user', JSON.stringify(userObj));
    if (userObj.branch) {
      setBranch(userObj.branch);
    }
  };

  // On mount, load user, branch, branches, and selectedBranch from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      if (parsedUser.branch) {
        setBranch(parsedUser.branch);
      }
    }
    const storedBranch = localStorage.getItem('branch');
    if (storedBranch) {
      setBranch(storedBranch);
    }
    const storedBranches = localStorage.getItem('branches');
    if (storedBranches) {
      setBranches(JSON.parse(storedBranches));
    }
    const storedSelectedBranch = localStorage.getItem('selectedBranch');
    
    if (storedSelectedBranch) {
      setSelectedBranch(storedSelectedBranch);
    }
  }, []);

  // When user changes, update localStorage and branch
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      if (user.branch) {
        setBranch(user.branch);
      }
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);
      const isValid = (event, fun_name, setstate) => {
      try {
        const form = event.currentTarget;
        event.preventDefault();
        setstate(true);
        if (form.checkValidity() === false) {
          event.stopPropagation();
          return false;
        } else {
          fun_name(event);
          return true;
        }
      } catch (error) {
        console.log(error)
      }
      
        };

  // When branch changes, update localStorage
  useEffect(() => {
    if (branch) {
      localStorage.setItem('branch', branch);
    } else {
      localStorage.removeItem('branch');
    }
  }, [branch]);

  // When branches or selectedBranch changes, update localStorage
  useEffect(() => {
    localStorage.setItem('branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    if (selectedBranch) {
      localStorage.setItem('selectedBranch', selectedBranch);
    } else {
      localStorage.removeItem('selectedBranch');
    }
  }, [selectedBranch]);

  // Set locations and selectedLocation when user or selectedBranch changes
  useEffect(() => {
    if (!user || !selectedBranch) return;
    // If user is RoleID 5, show all locations for the selected branch
    if (user.RoleID === 5) {
      const branchMapping = user.UserBranchMapping?.find(
        b => b.BranchCode === selectedBranch || b.BranchID === branches.find(br => br.code === selectedBranch)?.id
      );
      const allLocations = branchMapping?.UserLocationMapping || [];
      setLocations(allLocations);
      // Optionally set default selected location (as object)
      if (allLocations.length > 0) {
        if (!selectedLocation || !allLocations.some(loc => loc.LocationName === selectedLocation.LocationName)) {
          setSelectedLocation(allLocations[0]);
        }
      } else {
        setSelectedLocation(null);
      }
      return;
    }
    // Default logic for other roles
    const branchMapping = user.UserBranchMapping?.find(
      b => b.BranchCode === selectedBranch || b.BranchID === branches.find(br => br.code === selectedBranch)?.id
    );
    const locationList = branchMapping?.UserLocationMapping || [];
    setLocations(locationList);
    // Optionally set default selected location (as object)
    if (locationList.length > 0) {
      if (!selectedLocation || !locationList.some(loc => loc.LocationName === selectedLocation.LocationName)) {
        setSelectedLocation(locationList[0]);
      }
    } else {
      setSelectedLocation(null);
    }
  }, [user, selectedBranch, branches]);

  // When locations or selectedLocation changes, update localStorage
  useEffect(() => {
    localStorage.setItem('locations', JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    if (selectedLocation) {
      localStorage.setItem('selectedLocation', JSON.stringify(selectedLocation));
    } else {
      localStorage.removeItem('selectedLocation');
    }
  }, [selectedLocation]);

  return (
    <UserContext.Provider value={{ isValid,
      user, setUser, setUserAndPersist,
      branch, setBranch,
      branches, setBranches,
      selectedBranch, setSelectedBranch,
      locations, setLocations,
      selectedLocation, setSelectedLocation
    }}>
      {children}
    </UserContext.Provider>
  );
}; 