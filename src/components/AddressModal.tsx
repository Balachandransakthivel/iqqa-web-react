import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Check, Home, MapPin, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_COORDS } from '../services/api';
import { formatFullAddress } from '../utils/formatters';
import { DeliveryLocationMap, reverseGeocode } from './DeliveryLocationMap';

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

  // Stored internally for backend delivery validation (never displayed as raw numbers)
  const [dropLat, setDropLat] = useState<number>(selectedAddress?.latitude ?? DEFAULT_COORDS.latitude);
  const [dropLng, setDropLng] = useState<number>(selectedAddress?.longitude ?? DEFAULT_COORDS.longitude);
  const [detectedArea, setDetectedArea] = useState<string>('Move the map to pin your exact drop location');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const geocodeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (geocodeTimerRef.current) window.clearTimeout(geocodeTimerRef.current);
    };
  }, []);

  if (!addressModalOpen) return null;

  const close = () => {
    setAdding(false);
    setGeoError(null);
    setAddressModalOpen(false);
  };

  const scheduleGeocode = (lat: number, lng: number) => {
    if (geocodeTimerRef.current) window.clearTimeout(geocodeTimerRef.current);
    setDetectedArea('Finding address...');
    geocodeTimerRef.current = window.setTimeout(async () => {
      const result = await reverseGeocode(lat, lng);
      if (!result) {
        setDetectedArea('Delivery pin selected');
        return;
      }
      setDetectedArea(result.displayLabel);
      if (result.street) setStreet(result.street);
      if (result.locality) setLocality(result.locality);
      if (result.city) setCity(result.city);
      if (result.pincode) setPincode(result.pincode);
    }, 450);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Location access is not supported by your browser.');
      return;
    }
    setGeoError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        setDropLat(nextLat);
        setDropLng(nextLng);
        scheduleGeocode(nextLat, nextLng);
        setLocating(false);
      },
      () => {
        setGeoError('Please allow location permission or drag the map to pick your spot.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!houseLine.trim() || !city.trim() || !pincode.trim()) return;
    addAddress({
      label,
      fullName: fullName.trim() || 'IQQA Shopper',
      phone: phone.trim() || '9876543210',
      houseLine: houseLine.trim(),
      street: street.trim(),
      locality: locality.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      latitude: dropLat,
      longitude: dropLng,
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
      <div
        className="modal-sheet"
        style={{ maxWidth: adding ? 540 : 500 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
            {adding ? 'Confirm Delivery Location' : 'Select Delivery Location'}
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
                      ? '2px solid #0a0a0a'
                      : '1px solid var(--card-border)',
                    background: selected ? 'var(--secondary-bg)' : 'var(--white)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: selected ? '#0a0a0a' : 'var(--secondary-bg)',
                      color: selected ? '#fff' : '#0a0a0a',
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
                  {selected && <Check size={18} color="#0a0a0a" />}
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
            <DeliveryLocationMap
              interactive
              height={230}
              lat={dropLat}
              lng={dropLng}
              label={detectedArea}
              sublabel="Drag map to adjust your exact delivery spot"
              locating={locating}
              onLocateClick={handleUseLocation}
              onLocationChange={(lat, lng) => {
                setDropLat(lat);
                setDropLng(lng);
                scheduleGeocode(lat, lng);
              }}
            />

            {geoError && (
              <div style={{ fontSize: 12, color: 'var(--accent-red)' }}>{geoError}</div>
            )}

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
              placeholder="House / Flat / Floor No. *"
              value={houseLine}
              onChange={(e) => setHouseLine(e.target.value)}
              required
            />
            <input
              className="form-input"
              placeholder="Street / Building / Road"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Area / Locality"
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
                placeholder="Pincode *"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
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
                Save &amp; Continue
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
