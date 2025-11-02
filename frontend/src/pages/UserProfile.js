import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI, locationAPI } from '../services/api';

const UserProfile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [governorates, setGovernorates] = useState({});
  const [newAddress, setNewAddress] = useState({
    label: '',
    fullName: '',
    phone: '',
    governorate: '',
    city: '',
    street: '',
    building: '',
    floor: '',
    apartment: '',
    landmark: '',
    isDefault: false
  });

  useEffect(() => {
    fetchProfile();
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await locationAPI.getAllLocations();
      setGovernorates(response.data.data);
    } catch (error) {
      console.error('Error fetching locations:', error);
      // Fallback to empty object if API fails
      setGovernorates({});
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      setProfileData(response.data.data);
      setAddresses(response.data.data.addresses || []);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (field, value) => {
    setNewAddress(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'governorate' ? { city: '' } : {})
    }));
  };

  const validateAddress = () => {
    if (!newAddress.fullName.trim()) {
      alert('Please enter full name');
      return false;
    }
    if (!newAddress.phone.trim()) {
      alert('Please enter phone number');
      return false;
    }
    if (!newAddress.governorate) {
      alert('Please select governorate');
      return false;
    }
    if (!newAddress.city) {
      alert('Please select city');
      return false;
    }
    if (!newAddress.street.trim()) {
      alert('Please enter street address');
      return false;
    }
    return true;
  };

  const handleSaveAddress = async () => {
    if (!validateAddress()) return;

    try {
      setSaving(true);
      let updatedAddresses;
      
      if (editingAddressIndex !== null) {
        // Edit existing address
        updatedAddresses = [...addresses];
        updatedAddresses[editingAddressIndex] = newAddress;
      } else {
        // Add new address
        updatedAddresses = [...addresses, newAddress];
      }

      // If this address is set as default, unset others
      if (newAddress.isDefault) {
        updatedAddresses = updatedAddresses.map((addr, idx) => ({
          ...addr,
          isDefault: editingAddressIndex !== null 
            ? idx === editingAddressIndex 
            : idx === updatedAddresses.length - 1
        }));
      }

      await authAPI.updateProfile({ addresses: updatedAddresses });
      setAddresses(updatedAddresses);
      setShowAddressForm(false);
      setEditingAddressIndex(null);
      resetAddressForm();
    } catch (error) {
      console.error('Error saving address:', error);
      alert('Failed to save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditAddress = (index) => {
    setNewAddress(addresses[index]);
    setEditingAddressIndex(index);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (index) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    try {
      setSaving(true);
      const updatedAddresses = addresses.filter((_, idx) => idx !== index);
      await authAPI.updateProfile({ addresses: updatedAddresses });
      setAddresses(updatedAddresses);
    } catch (error) {
      console.error('Error deleting address:', error);
      alert('Failed to delete address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefaultAddress = async (index) => {
    try {
      setSaving(true);
      const updatedAddresses = addresses.map((addr, idx) => ({
        ...addr,
        isDefault: idx === index
      }));
      await authAPI.updateProfile({ addresses: updatedAddresses });
      setAddresses(updatedAddresses);
    } catch (error) {
      console.error('Error setting default address:', error);
      alert('Failed to set default address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const resetAddressForm = () => {
    setNewAddress({
      label: '',
      fullName: '',
      phone: '',
      governorate: '',
      city: '',
      street: '',
      building: '',
      floor: '',
      apartment: '',
      landmark: '',
      isDefault: false
    });
  };

  const formatMemberDate = (dateString) => {
    if (!dateString) return 'Not available';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Not available';
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '48px' }}>⏳</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '20px 0',
        marginBottom: '40px'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{ margin: 0, color: '#1f2937', fontSize: '24px', fontWeight: '600' }}>
            👤 My Profile
          </h1>
          <button
            onClick={() => navigate(user?.role === 'seller' ? '/seller/dashboard' : '/dashboard')}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ paddingBottom: '40px' }}>
        {/* Profile Information */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '32px',
          marginBottom: '24px',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: '0 0 24px 0', color: '#1f2937', fontSize: '20px', fontWeight: '600' }}>
            Profile Information
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', color: '#6b7280', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                Full Name
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                color: '#1f2937',
                fontSize: '15px'
              }}>
                {profileData?.name}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#6b7280', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                Email Address
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                color: '#1f2937',
                fontSize: '15px'
              }}>
                {profileData?.email}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#6b7280', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                Account Type
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                color: '#1f2937',
                fontSize: '15px',
                textTransform: 'capitalize'
              }}>
                {profileData?.role}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', color: '#6b7280', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                Member Since
              </label>
              <div style={{
                padding: '12px 16px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                color: '#1f2937',
                fontSize: '15px'
              }}>
                {formatMemberDate(profileData?.createdAt)}
              </div>
            </div>
          </div>
        </div>

        {/* Addresses Section */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <h2 style={{ margin: 0, color: '#1f2937', fontSize: '20px', fontWeight: '600' }}>
              Delivery Addresses
            </h2>
            {!showAddressForm && (
              <button
                onClick={() => {
                  resetAddressForm();
                  setEditingAddressIndex(null);
                  setShowAddressForm(true);
                }}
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
                + Add New Address
              </button>
            )}
          </div>

          {/* Address Form */}
          {showAddressForm && (
            <div style={{
              background: '#f9fafb',
              borderRadius: '12px',
              padding: '24px',
              marginBottom: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{ margin: '0 0 20px 0', color: '#1f2937', fontSize: '18px', fontWeight: '600' }}>
                {editingAddressIndex !== null ? 'Edit Address' : 'Add New Address'}
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Address Label (e.g., Home, Work) *
                  </label>
                  <input
                    type="text"
                    value={newAddress.label}
                    onChange={(e) => handleAddressChange('label', e.target.value)}
                    placeholder="Home"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={newAddress.fullName}
                    onChange={(e) => handleAddressChange('fullName', e.target.value)}
                    placeholder="Ahmed Mohamed"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={newAddress.phone}
                    onChange={(e) => handleAddressChange('phone', e.target.value)}
                    placeholder="01012345678"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Governorate *
                  </label>
                  <select
                    value={newAddress.governorate}
                    onChange={(e) => handleAddressChange('governorate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="">Select Governorate</option>
                    {Object.keys(governorates).sort().map(gov => (
                      <option key={gov} value={gov}>{gov}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    City *
                  </label>
                  <select
                    value={newAddress.city}
                    onChange={(e) => handleAddressChange('city', e.target.value)}
                    disabled={!newAddress.governorate}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box',
                      background: !newAddress.governorate ? '#e5e7eb' : 'white'
                    }}
                  >
                    <option value="">Select City</option>
                    {newAddress.governorate && governorates[newAddress.governorate]?.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Street Address *
                  </label>
                  <input
                    type="text"
                    value={newAddress.street}
                    onChange={(e) => handleAddressChange('street', e.target.value)}
                    placeholder="123 Main Street"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Building Number
                  </label>
                  <input
                    type="text"
                    value={newAddress.building}
                    onChange={(e) => handleAddressChange('building', e.target.value)}
                    placeholder="Building 15"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Floor
                  </label>
                  <input
                    type="text"
                    value={newAddress.floor}
                    onChange={(e) => handleAddressChange('floor', e.target.value)}
                    placeholder="3rd Floor"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Apartment Number
                  </label>
                  <input
                    type="text"
                    value={newAddress.apartment}
                    onChange={(e) => handleAddressChange('apartment', e.target.value)}
                    placeholder="Apt 5"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: '#374151', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={newAddress.landmark}
                    onChange={(e) => handleAddressChange('landmark', e.target.value)}
                    placeholder="Near City Mall"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={newAddress.isDefault}
                      onChange={(e) => handleAddressChange('isDefault', e.target.checked)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <span style={{ color: '#374151', fontSize: '14px', fontWeight: '500' }}>
                      Set as default address
                    </span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button
                  onClick={handleSaveAddress}
                  disabled={saving}
                  style={{
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    opacity: saving ? 0.6 : 1
                  }}
                >
                  {saving ? 'Saving...' : editingAddressIndex !== null ? 'Update Address' : 'Save Address'}
                </button>
                <button
                  onClick={() => {
                    setShowAddressForm(false);
                    setEditingAddressIndex(null);
                    resetAddressForm();
                  }}
                  disabled={saving}
                  style={{
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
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

          {/* Addresses List */}
          {addresses.length === 0 && !showAddressForm ? (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📍</div>
              <p>No addresses added yet</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {addresses.map((address, index) => (
                <div
                  key={index}
                  style={{
                    background: address.isDeactivated ? '#fff1f2' : address.isDefault ? '#f0f9ff' : 'white',
                    border: address.isDeactivated ? '2px solid #fca5a5' : address.isDefault ? '2px solid #007bff' : '1px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '20px',
                    position: 'relative',
                    opacity: address.isDeactivated ? 0.85 : 1
                  }}
                >
                  {address.isDeactivated && (
                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      background: '#dc2626',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      ⚠️ Unavailable
                    </div>
                  )}
                  {address.isDefault && !address.isDeactivated && (
                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      background: '#007bff',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      Default
                    </div>
                  )}

                  {address.isDeactivated && (
                    <div style={{
                      background: '#fee2e2',
                      border: '1px solid #fca5a5',
                      borderRadius: '8px',
                      padding: '12px',
                      marginBottom: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '20px' }}>⚠️</span>
                      <div>
                        <p style={{ margin: 0, color: '#991b1b', fontSize: '13px', fontWeight: '600' }}>
                          This address is no longer available
                        </p>
                        <p style={{ margin: '4px 0 0 0', color: '#dc2626', fontSize: '12px' }}>
                          {address.deactivationReason || 'The location has been deactivated by administrators'}
                        </p>
                      </div>
                    </div>
                  )}

                  <div style={{ marginBottom: '12px' }}>
                    <h4 style={{
                      margin: '0 0 8px 0',
                      color: '#1f2937',
                      fontSize: '16px',
                      fontWeight: '600'
                    }}>
                      {address.label || 'Address'}
                    </h4>
                    <p style={{ margin: '0 0 4px 0', color: '#374151', fontSize: '14px' }}>
                      <strong>{address.fullName}</strong>
                    </p>
                    <p style={{ margin: '0 0 4px 0', color: '#6b7280', fontSize: '14px' }}>
                      {address.phone}
                    </p>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '14px', lineHeight: '1.6' }}>
                      {address.street}
                      {address.building && `, Building ${address.building}`}
                      {address.floor && `, Floor ${address.floor}`}
                      {address.apartment && `, Apt ${address.apartment}`}
                      <br />
                      {address.city}, {address.governorate}
                      {address.landmark && (
                        <>
                          <br />
                          <em>Near {address.landmark}</em>
                        </>
                      )}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
                    {!address.isDefault && !address.isDeactivated && (
                      <button
                        onClick={() => handleSetDefaultAddress(index)}
                        disabled={saving}
                        style={{
                          background: 'transparent',
                          color: '#007bff',
                          border: '1px solid #007bff',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          cursor: saving ? 'not-allowed' : 'pointer',
                          fontSize: '13px',
                          fontWeight: '500',
                          opacity: saving ? 0.6 : 1
                        }}
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      onClick={() => handleEditAddress(index)}
                      disabled={saving}
                      style={{
                        background: 'transparent',
                        color: '#6b7280',
                        border: '1px solid #d1d5db',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        fontSize: '13px',
                        fontWeight: '500',
                        opacity: saving ? 0.6 : 1
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAddress(index)}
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
