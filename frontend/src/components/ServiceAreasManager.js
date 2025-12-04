import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { locationAPI, authAPI } from '../services/api';

const ServiceAreasManager = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState({});
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [selectedServiceAreas, setSelectedServiceAreas] = useState(user?.serviceAreas || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    if (user?.serviceAreas) {
      setSelectedServiceAreas(user.serviceAreas);
    }
  }, [user]);

  const fetchLocations = async () => {
    try {
      setLocationsLoading(true);
      const response = await locationAPI.getAllLocations();
      if (response.data.success) {
        setLocations(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setLocationsLoading(false);
    }
  };

  const handleGovernorateChange = (governorate) => {
    // When governorate changes, reset cities selection
    setSelectedServiceAreas(prev => {
      const newAreas = prev.filter(area => area.governorate !== governorate);
      return newAreas;
    });
  };

  const handleCityToggle = (governorate, city) => {
    setSelectedServiceAreas(prev => {
      const existingGovIndex = prev.findIndex(area => area.governorate === governorate);

      if (existingGovIndex >= 0) {
        // Governorate exists, toggle city
        const existingCities = prev[existingGovIndex].cities;
        const cityExists = existingCities.includes(city);

        if (cityExists) {
          // Remove city
          const newCities = existingCities.filter(c => c !== city);
          if (newCities.length === 0) {
            // Remove governorate if no cities left
            return prev.filter(area => area.governorate !== governorate);
          } else {
            // Update cities
            const newAreas = [...prev];
            newAreas[existingGovIndex] = { ...newAreas[existingGovIndex], cities: newCities };
            return newAreas;
          }
        } else {
          // Add city
          const newAreas = [...prev];
          newAreas[existingGovIndex] = {
            ...newAreas[existingGovIndex],
            cities: [...existingCities, city]
          };
          return newAreas;
        }
      } else {
        // Add new governorate with city
        return [...prev, { governorate, cities: [city] }];
      }
    });
  };

  const removeServiceArea = (governorate, city) => {
    handleCityToggle(governorate, city);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await authAPI.updateProfile({
        serviceAreas: selectedServiceAreas
      });

      if (response.data.success) {
        updateUser(response.data.data);
        alert('Service areas updated successfully!');
      }
    } catch (error) {
      console.error('Error updating service areas:', error);
      alert('Failed to update service areas. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (locationsLoading) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '40px 30px',
        textAlign: 'center',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ fontSize: '24px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#6b7280', margin: 0 }}>Loading locations...</p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '30px',
      border: '1px solid #e5e7eb'
    }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          color: '#1f2937',
          fontSize: '24px',
          fontWeight: '600',
          margin: '0 0 8px 0'
        }}>
          Manage Service Areas
        </h2>
        <p style={{
          color: '#6b7280',
          fontSize: '14px',
          margin: 0,
          lineHeight: '1.5'
        }}>
          Select the areas where you can provide delivery services. Leave empty to indicate you ship anywhere.
        </p>
      </div>

      {Object.keys(locations).length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6b7280' }}>
          No locations available
        </div>
      ) : (
        <div style={{
          maxHeight: '400px',
          overflowY: 'auto',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px'
        }}>
          {Object.entries(locations).map(([governorate, cities]) => (
            <div key={governorate} style={{ marginBottom: '24px' }}>
              <h3 style={{
                margin: '0 0 12px 0',
                color: '#1f2937',
                fontSize: '18px',
                fontWeight: '600'
              }}>
                {governorate}
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: '8px'
              }}>
                {cities.map(city => {
                  const isSelected = selectedServiceAreas.some(area =>
                    area.governorate === governorate && area.cities.includes(city)
                  );
                  return (
                    <label
                      key={city}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        padding: '8px',
                        borderRadius: '6px',
                        backgroundColor: isSelected ? '#dbeafe' : 'transparent',
                        border: isSelected ? '1px solid #3b82f6' : '1px solid #e5e7eb',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleCityToggle(governorate, city)}
                        style={{ marginRight: '8px' }}
                      />
                      <span style={{ fontSize: '14px', color: '#374151' }}>{city}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedServiceAreas.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{
            margin: '0 0 12px 0',
            color: '#1f2937',
            fontSize: '16px',
            fontWeight: '600'
          }}>
            Selected Service Areas:
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {selectedServiceAreas.map(area =>
              area.cities.map(city => (
                <span
                  key={`${area.governorate}-${city}`}
                  style={{
                    backgroundColor: '#dbeafe',
                    color: '#1e40af',
                    padding: '6px 10px',
                    borderRadius: '16px',
                    fontSize: '13px',
                    fontWeight: '500',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    border: '1px solid #3b82f6'
                  }}
                >
                  {area.governorate} - {city}
                  <button
                    type="button"
                    onClick={() => removeServiceArea(area.governorate, city)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#1e40af',
                      cursor: 'pointer',
                      fontSize: '16px',
                      padding: '0',
                      marginLeft: '2px',
                      lineHeight: '1'
                    }}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
      )}

      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px'
      }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.6 : 1,
            transition: 'opacity 0.2s ease'
          }}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default ServiceAreasManager;