import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const SuperUserLocations = ({ token }) => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState({
    governorate: '',
    cities: []
  });
  const [newCity, setNewCity] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');

  useEffect(() => {
    if (token) {
      fetchLocations();
    }
  }, [token]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/superuser/locations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLocations(response.data.data);
    } catch (error) {
      console.error('Error fetching locations:', error);
      alert('Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGovernorate = async () => {
    if (!newLocation.governorate.trim()) {
      alert('Please enter a governorate name');
      return;
    }

    try {
      setSaving(true);
      await axios.post(
        `${API_URL}/superuser/locations`,
        newLocation,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNewLocation({ governorate: '', cities: [] });
      setShowAddForm(false);
      fetchLocations();
      alert('Governorate added successfully');
    } catch (error) {
      console.error('Error adding governorate:', error);
      alert(error.response?.data?.message || 'Failed to add governorate');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLocation = async (locationId) => {
    if (!editingLocation) return;

    try {
      setSaving(true);
      await axios.put(
        `${API_URL}/superuser/locations/${locationId}`,
        editingLocation,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setEditingLocation(null);
      fetchLocations();
      alert('Location updated successfully');
    } catch (error) {
      console.error('Error updating location:', error);
      alert(error.response?.data?.message || 'Failed to update location');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCity = async (locationId) => {
    if (!newCity.trim()) {
      alert('Please enter a city name');
      return;
    }

    try {
      setSaving(true);
      await axios.post(
        `${API_URL}/superuser/locations/${locationId}/cities`,
        { city: newCity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNewCity('');
      fetchLocations();
      alert('City added successfully');
    } catch (error) {
      console.error('Error adding city:', error);
      alert(error.response?.data?.message || 'Failed to add city');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveCity = async (locationId, cityName) => {
    if (!window.confirm(`Are you sure you want to remove ${cityName}?`)) return;

    try {
      setSaving(true);
      await axios.delete(
        `${API_URL}/superuser/locations/${locationId}/cities/${encodeURIComponent(cityName)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchLocations();
      alert('City removed successfully');
    } catch (error) {
      console.error('Error removing city:', error);
      alert(error.response?.data?.message || 'Failed to remove city');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLocation = async (locationId, governorate) => {
    if (!window.confirm(`Are you sure you want to delete ${governorate}? This will remove all its cities.`)) return;

    try {
      setSaving(true);
      await axios.delete(
        `${API_URL}/superuser/locations/${locationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchLocations();
      alert('Location deleted successfully');
    } catch (error) {
      console.error('Error deleting location:', error);
      alert(error.response?.data?.message || 'Failed to delete location');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (location) => {
    try {
      setSaving(true);
      await axios.put(
        `${API_URL}/superuser/locations/${location._id}`,
        { isActive: !location.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchLocations();
    } catch (error) {
      console.error('Error toggling location status:', error);
      alert('Failed to update location status');
    } finally {
      setSaving(false);
    }
  };

  const filteredLocations = locations.filter(location => {
    const matchesSearch = location.governorate.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterActive === 'all' || 
      (filterActive === 'active' && location.isActive) ||
      (filterActive === 'inactive' && !location.isActive);
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px' }}>⏳</div>
        <p>Loading locations...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ margin: '0 0 20px 0', color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
          📍 Location Management
        </h2>

        {/* Search and Filter */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search governorates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            style={{
              padding: '10px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          >
            <option value="all">All Locations</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            + Add Governorate
          </button>
        </div>

        {/* Add Governorate Form */}
        {showAddForm && (
          <div style={{
            background: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>
              Add New Governorate
            </h3>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                  Governorate Name *
                </label>
                <input
                  type="text"
                  value={newLocation.governorate}
                  onChange={(e) => setNewLocation({ ...newLocation, governorate: e.target.value })}
                  placeholder="e.g., Cairo"
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <button
                onClick={handleAddGovernorate}
                disabled={saving}
                style={{
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  opacity: saving ? 0.6 : 1
                }}
              >
                {saving ? 'Adding...' : 'Add'}
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewLocation({ governorate: '', cities: [] });
                }}
                disabled={saving}
                style={{
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  opacity: saving ? 0.6 : 1
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          marginBottom: '20px'
        }}>
          <div style={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: '#007bff', marginBottom: '8px' }}>
              {locations.length}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Governorates</div>
          </div>
          <div style={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: '#28a745', marginBottom: '8px' }}>
              {locations.filter(l => l.isActive).length}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Active</div>
          </div>
          <div style={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', fontWeight: '700', color: '#17a2b8', marginBottom: '8px' }}>
              {locations.reduce((sum, loc) => sum + loc.cities.length, 0)}
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Cities</div>
          </div>
        </div>
      </div>

      {/* Locations List */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {filteredLocations.map((location) => (
          <div
            key={location._id}
            style={{
              background: 'white',
              border: `2px solid ${location.isActive ? '#e5e7eb' : '#fca5a5'}`,
              borderRadius: '12px',
              padding: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>
                  {location.governorate}
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#6b7280' }}>
                  {location.cities.length} cities
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  background: location.isActive ? '#d1fae5' : '#fee2e2',
                  color: location.isActive ? '#065f46' : '#991b1b'
                }}>
                  {location.isActive ? 'Active' : 'Inactive'}
                </span>
                <button
                  onClick={() => handleToggleActive(location)}
                  disabled={saving}
                  style={{
                    background: 'transparent',
                    border: '1px solid #d1d5db',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  {location.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleDeleteLocation(location._id, location.governorate)}
                  disabled={saving}
                  style={{
                    background: 'transparent',
                    color: '#dc2626',
                    border: '1px solid #dc2626',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Cities List */}
            <div style={{
              background: '#f9fafb',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '12px'
            }}>
              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                Cities ({location.cities.length})
              </h4>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '12px'
              }}>
                {location.cities.map((city, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      fontSize: '13px'
                    }}
                  >
                    <span>{city}</span>
                    <button
                      onClick={() => handleRemoveCity(location._id, city)}
                      disabled={saving}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#dc2626',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        padding: '2px',
                        fontSize: '16px',
                        lineHeight: '1',
                        opacity: saving ? 0.6 : 1
                      }}
                      title="Remove city"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Add City Form */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Add new city..."
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCity(location._id);
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '13px'
                  }}
                />
                <button
                  onClick={() => handleAddCity(location._id)}
                  disabled={saving}
                  style={{
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  Add City
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredLocations.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#6b7280'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔍</div>
          <p style={{ fontSize: '16px' }}>No locations found</p>
        </div>
      )}
    </div>
  );
};

export default SuperUserLocations;
