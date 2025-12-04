import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { categoryAPI, productAPI, locationAPI } from '../services/api';

const AddProduct = ({ onProductAdded, onProductUpdated, onClose, product = null }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [locations, setLocations] = useState({});
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [selectedShippingLocations, setSelectedShippingLocations] = useState(product?.shippingLocations || []);
  const [formData, setFormData] = useState({
    title: product?.title || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category?._id || product?.category || '',
    stock: product?.stock || '',
    deliveryTime: {
      min: product?.deliveryTime?.min || '',
      max: product?.deliveryTime?.max || ''
    },
    images: product?.images?.length > 0 ? product.images : [''],
    tags: product?.tags?.join(', ') || '',
    shippingLocations: product?.shippingLocations || []
  });

  // Fetch categories and locations on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const categoryResponse = await categoryAPI.getActiveCategories();
        if (categoryResponse.data.success) {
          setCategories(categoryResponse.data.data);
          // Set default category to first available if exists and not editing
          if (categoryResponse.data.data.length > 0 && !product) {
            setFormData(prev => ({ ...prev, category: categoryResponse.data.data[0]._id }));
          }
        }

        // Fetch locations
        const locationResponse = await locationAPI.getAllLocations();
        if (locationResponse.data.success) {
          setLocations(locationResponse.data.data);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setErrors({ submit: 'Failed to load categories and locations' });
      } finally {
        setCategoriesLoading(false);
        setLocationsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update formData when product or categories change
  useEffect(() => {
    if (product && categories.length > 0) {
      const categoryId = product.category?._id || product.category;
      // Check if the product's category exists in the loaded categories
      const categoryExists = categories.some(cat => cat._id === categoryId);
      setFormData(prev => ({
        ...prev,
        title: product.title || '',
        description: product.description || '',
        price: product.price || '',
        category: categoryExists ? categoryId : (categories.length > 0 ? categories[0]._id : ''),
        stock: product.stock || '',
        deliveryTime: {
          min: product.deliveryTime?.min || '',
          max: product.deliveryTime?.max || ''
        },
        images: product.images?.length > 0 ? product.images : [''],
        tags: product.tags?.join(', ') || '',
        shippingLocations: product.shippingLocations || []
      }));
      setSelectedShippingLocations(product.shippingLocations || []);
    }
  }, [product, categories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('deliveryTime')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        deliveryTime: {
          ...prev.deliveryTime,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (index, value) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData(prev => ({ ...prev, images: newImages }));
  };

  const addImageField = () => {
    if (formData.images.length < 5) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, '']
      }));
    }
  };

  const removeImageField = (index) => {
    if (formData.images.length > 1) {
      const newImages = formData.images.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, images: newImages }));
    }
  };

  const handleGovernorateChange = (governorate) => {
    // When governorate changes, reset cities selection
    setSelectedShippingLocations(prev => {
      const newLocations = prev.filter(loc => loc.governorate !== governorate);
      return newLocations;
    });
  };

  const handleCityToggle = (governorate, city) => {
    setSelectedShippingLocations(prev => {
      const existingGovIndex = prev.findIndex(loc => loc.governorate === governorate);

      if (existingGovIndex >= 0) {
        // Governorate exists, toggle city
        const existingCities = prev[existingGovIndex].cities;
        const cityExists = existingCities.includes(city);

        if (cityExists) {
          // Remove city
          const newCities = existingCities.filter(c => c !== city);
          if (newCities.length === 0) {
            // Remove governorate if no cities left
            return prev.filter(loc => loc.governorate !== governorate);
          } else {
            // Update cities
            const newLocations = [...prev];
            newLocations[existingGovIndex] = { ...newLocations[existingGovIndex], cities: newCities };
            return newLocations;
          }
        } else {
          // Add city
          const newLocations = [...prev];
          newLocations[existingGovIndex] = {
            ...newLocations[existingGovIndex],
            cities: [...existingCities, city]
          };
          return newLocations;
        }
      } else {
        // Add new governorate with city
        return [...prev, { governorate, cities: [city] }];
      }
    });
  };

  const removeShippingLocation = (governorate, city) => {
    handleCityToggle(governorate, city);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Product title is required';
    if (!formData.description.trim()) newErrors.description = 'Product description is required';
    if (!formData.price || formData.price <= 0) newErrors.price = 'Valid price is required';
    if (!formData.stock || formData.stock < 0) newErrors.stock = 'Valid stock quantity is required';
    if (!formData.deliveryTime.min || formData.deliveryTime.min < 1) {
      newErrors['deliveryTime.min'] = 'Minimum delivery time must be at least 1 day';
    }
    if (!formData.deliveryTime.max || formData.deliveryTime.max < 1) {
      newErrors['deliveryTime.max'] = 'Maximum delivery time must be at least 1 day';
    }
    if (formData.deliveryTime.max < formData.deliveryTime.min) {
      newErrors['deliveryTime.max'] = 'Maximum delivery time cannot be less than minimum';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem('token');
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        deliveryTime: {
          min: parseInt(formData.deliveryTime.min),
          max: parseInt(formData.deliveryTime.max)
        },
        images: formData.images.filter(img => img.trim() !== ''),
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        shippingLocations: selectedShippingLocations
      };

      let response;
      if (product) {
        // Update existing product
        response = await productAPI.updateProduct(product._id, productData);
        if (response.data.success) {
          onProductUpdated && onProductUpdated(response.data.data);
          onClose && onClose();
        }
      } else {
        // Create new product
        response = await productAPI.createProduct(productData);
        if (response.data.success) {
          onProductAdded && onProductAdded(response.data.data);
          onClose && onClose();
          // Reset form
          setFormData({
            title: '',
            description: '',
            price: '',
            category: categories.length > 0 ? categories[0]._id : '',
            stock: '',
            deliveryTime: { min: '', max: '' },
            images: [''],
            tags: ''
          });
        }
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || `Failed to ${product ? 'update' : 'create'} product`;
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '0px 20px 20px 20px',
      overflow: 'auto'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '15px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        margin: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '30px 30px 20px 30px',
          borderBottom: '1px solid #eee'
        }}>
          <h2 style={{ margin: 0, color: '#333' }}>📦 {product ? 'Edit Product' : 'Add New Product'}</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{
          padding: '30px',
          overflowY: 'auto',
          flex: 1
        }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Product Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter product title"
              maxLength="100"
            />
            {errors.title && <div className="error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-control"
              placeholder="Describe your product"
              rows="4"
              maxLength="1000"
            />
            {errors.description && <div className="error">{errors.description}</div>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                Price ($) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="form-control"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
              {errors.price && <div className="error">{errors.price}</div>}
            </div>

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                className="form-control"
                placeholder="0"
                min="0"
              />
              {errors.stock && <div className="error">{errors.stock}</div>}
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="form-control"
              disabled={categoriesLoading}
            >
              {categoriesLoading ? (
                <option>Loading categories...</option>
              ) : categories.length === 0 ? (
                <option>No categories available</option>
              ) : (
                categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))
              )}
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
              Delivery Time (Days) *
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <input
                  type="number"
                  name="deliveryTime.min"
                  value={formData.deliveryTime.min}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Min days"
                  min="1"
                />
                {errors['deliveryTime.min'] && <div className="error">{errors['deliveryTime.min']}</div>}
              </div>
              <div>
                <input
                  type="number"
                  name="deliveryTime.max"
                  value={formData.deliveryTime.max}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Max days"
                  min="1"
                />
                {errors['deliveryTime.max'] && <div className="error">{errors['deliveryTime.max']}</div>}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Product Images (URLs)
            </label>
            {formData.images.map((image, index) => (
              <div key={index} style={{ display: 'flex', marginBottom: '10px' }}>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => handleImageChange(index, e.target.value)}
                  className="form-control"
                  placeholder="https://example.com/image.jpg"
                  style={{ marginRight: '10px' }}
                />
                {formData.images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImageField(index)}
                    style={{
                      padding: '10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {formData.images.length < 5 && (
              <button
                type="button"
                onClick={addImageField}
                style={{
                  padding: '10px 15px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                + Add Image
              </button>
            )}
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Tags (comma-separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="form-control"
              placeholder="electronics, gadget, smartphone"
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
              Shipping Locations (Optional)
            </label>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
              Select the locations where you can ship this product. Leave empty to ship anywhere.
            </p>

            {locationsLoading ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                Loading locations...
              </div>
            ) : Object.keys(locations).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                No locations available
              </div>
            ) : (
              <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '5px', padding: '15px' }}>
                {Object.entries(locations).map(([governorate, cities]) => (
                  <div key={governorate} style={{ marginBottom: '20px' }}>
                    <h4 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '16px' }}>
                      {governorate}
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                      {cities.map(city => {
                        const isSelected = selectedShippingLocations.some(loc =>
                          loc.governorate === governorate && loc.cities.includes(city)
                        );
                        return (
                          <label
                            key={city}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              padding: '5px',
                              borderRadius: '3px',
                              backgroundColor: isSelected ? '#e3f2fd' : 'transparent'
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleCityToggle(governorate, city)}
                              style={{ marginRight: '8px' }}
                            />
                            <span style={{ fontSize: '14px' }}>{city}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedShippingLocations.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <h5 style={{ margin: '0 0 10px 0', color: '#333' }}>Selected Locations:</h5>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedShippingLocations.map(loc =>
                    loc.cities.map(city => (
                      <span
                        key={`${loc.governorate}-${city}`}
                        style={{
                          backgroundColor: '#e3f2fd',
                          color: '#1976d2',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        {loc.governorate} - {city}
                        <button
                          type="button"
                          onClick={() => removeShippingLocation(loc.governorate, city)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#1976d2',
                            cursor: 'pointer',
                            fontSize: '14px',
                            padding: '0',
                            marginLeft: '2px'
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
          </div>

          {errors.submit && (
            <div className="error" style={{ marginBottom: '15px', textAlign: 'center' }}>
              {errors.submit}
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'flex-end',
            marginTop: '25px'
          }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ padding: '12px 25px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ padding: '12px 25px' }}
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;