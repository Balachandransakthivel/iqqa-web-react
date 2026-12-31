import React, { useState } from 'react';
import { Briefcase, Check, Crosshair, Home, MapPin, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_COORDS } from '../services/api';
import { formatFullAddress } from '../utils/formatters';

export const AddressModal: React.FC = () => {
  const {
    addressModalOpen,
    setAddressModalOpen,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
  } = useApp();

  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [houseLine, setHouseLine] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [latitude, setLatitude] = useState<string>(String(DEFAULT_COORDS.latitude));
  const [longitude, setLongitude] = useState<string>(String(DEFAULT_COORDS.longitude));
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  if (!addressModalOpen) return null;

  const close = () => {
    setAdding(false);
    setGeoError(null);
    setAddressModalOpen(false);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      (err) => {
        setGeoError(err.message || 'Could not detect location. Please enter coordinates manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!houseLine.trim() || !city.trim() || !pincode.trim()) return;
    const parsedLat = Number(latitude);
    const parsedLng = Number(longitude);
    addAddress({
      label,
      fullName: fullName.trim() || 'IQQA Shopper',
      phone: phone.trim() || '9876543210',
      houseLine: houseLine.trim(),
      street: street.trim(),
      locality: locality.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      latitude: Number.isFinite(parsedLat) ? parsedLat : DEFAULT_COORDS.latitude,
      longitude: Number.isFinite(parsedLng) ? parsedLng : DEFAULT_COORDS.longitude,
      isDefault: addresses.length === 0,
    });
    setHouseLine('');
    setStreet('');
    setLocality('');
    setCity('');
    setPincode('');
    close();
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
            {adding ? 'Add New Address' : 'Select Delivery Location'}
          </h3>
          <button type="button" className="icon-circle-btn" onClick={close}>
            <X size={18} />
          </button>
        </div>

        {!adding ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {addresses.map((addr) => {
              const selected = selectedAddress?.id === addr.id;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    selectAddress(addr.id);
                    close();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: 14,
                    borderRadius: 12,
                    border: selected
                      ? '2px solid var(--blinkit-green)'
                      : '1px solid var(--card-border)',
                    background: selected ? 'var(--blinkit-green-bg)' : 'var(--white)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: 'var(--secondary-bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {addr.label === 'Home' ? (
                      <Home size={16} />
                    ) : addr.label === 'Work' ? (
                      <Briefcase size={16} />
                    ) : (
                      <MapPin size={16} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{addr.label}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--secondary-text)', marginTop: 2 }}>
                      {formatFullAddress(addr)}
                    </div>
                  </div>
                  {selected && <Check size={18} color="var(--blinkit-green)" />}
                </button>
              );
            })}

            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ marginTop: 6 }}
              onClick={() => setAdding(true)}
            >
              <Plus size={18} /> Add New Address
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="chips-row">
              {['Home', 'Work', 'Other'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip ${label === tag ? 'active' : ''}`}
                  onClick={() => setLabel(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="form-grid-2">
              <input
                className="form-input"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <input
                className="form-input"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <input
              className="form-input"
              placeholder="House / Flat / Building *"
              value={houseLine}
              onChange={(e) => setHouseLine(e.target.value)}
              required
            />
            <input
              className="form-input"
              placeholder="Street / Road"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Locality / Area"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
            />
            <div className="form-grid-2">
              <input
                className="form-input"
                placeholder="City *"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
              <input
                className="form-input"
                placeholder="Pincode (6 digits) *"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--secondary-text)' }}>
                  Map Coordinates (for live store discovery)
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ minHeight: 30, fontSize: 11.5 }}
                  onClick={handleUseLocation}
                  disabled={locating}
                >
                  <Crosshair size={13} /> {locating ? 'Locating...' : 'Use My Location'}
                </button>
              </div>
              <div className="form-grid-2">
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  placeholder="Latitude"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                />
                <input
                  className="form-input"
                  type="number"
                  step="any"
                  placeholder="Longitude"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                />
              </div>
              {geoError && (
                <div style={{ fontSize: 11.5, color: 'var(--accent-red)' }}>{geoError}</div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={() => setAdding(false)}
              >
                Back
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Save Address
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
