import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Check, Home, MapPin, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_COORDS } from '../services/api';
import { formatFullAddress } from '../utils/formatters';
import { DeliveryLocationMap, reverseGeocode } from './DeliveryLocationMap';

export const AddressModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    addressModalOpen,
    addressModalStartAdding,
    setAddressModalOpen,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    consumeCheckoutRedirect,
    cart,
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
  const [formError, setFormError] = useState<string | null>(null);

  // Stored internally for backend delivery validation (never displayed as raw numbers)
  const [dropLat, setDropLat] = useState<number>(selectedAddress?.latitude ?? DEFAULT_COORDS.latitude);
  const [dropLng, setDropLng] = useState<number>(selectedAddress?.longitude ?? DEFAULT_COORDS.longitude);
  const [detectedArea, setDetectedArea] = useState<string>('Move the map to pin your exact drop location');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const geocodeTimerRef = useRef<number | null>(null);

  const scheduleGeocode = useCallback((lat: number, lng: number) => {
    if (geocodeTimerRef.current) window.clearTimeout(geocodeTimerRef.current);
    setDetectedArea('Finding your location...');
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
    }, 350);
  }, []);

  // Open straight into the interactive map picker when requested (e.g., right after login)
  useEffect(() => {
    if (!addressModalOpen) return;
    if (addressModalStartAdding) {
      setAdding(true);
    }
  }, [addressModalOpen, addressModalStartAdding]);

  // Sync pin coordinates and fetch human-readable area whenever the map picker opens
  useEffect(() => {
    if (!addressModalOpen || !adding) return;
    const initLat = selectedAddress?.latitude ?? DEFAULT_COORDS.latitude;
    const initLng = selectedAddress?.longitude ?? DEFAULT_COORDS.longitude;
    setDropLat(initLat);
    setDropLng(initLng);
    setFormError(null);
    scheduleGeocode(initLat, initLng);
  }, [addressModalOpen, adding, selectedAddress?.latitude, selectedAddress?.longitude, scheduleGeocode]);

  useEffect(() => {
    return () => {
      if (geocodeTimerRef.current) window.clearTimeout(geocodeTimerRef.current);
    };
  }, []);

  if (!addressModalOpen) return null;

  const close = () => {
    setAdding(false);
    setGeoError(null);
    setFormError(null);
    setAddressModalOpen(false);
  };

  const finishWithOptionalCheckout = () => {
    const shouldGoCheckout = consumeCheckoutRedirect() && cart.length > 0;
    close();
    if (shouldGoCheckout) {
      navigate('/checkout');
    }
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
    setFormError(null);

    const cleanHouse = houseLine.trim();
    const cleanCity = city.trim();
    const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);

    if (!cleanHouse) {
      setFormError('Please enter your House / Flat / Floor number.');
      return;
    }
    if (!cleanCity) {
      setFormError('Please enter your city.');
      return;
    }
    if (cleanPin.length !== 6 || cleanPin[0] === '0') {
      setFormError('Please enter a valid 6-digit pincode.');
      return;
    }

    addAddress({
      label,
      fullName: fullName.trim() || 'IQQA Shopper',
      phone: phone.trim() || '9876543210',
      houseLine: cleanHouse,
      street: street.trim(),
      locality: locality.trim(),
      city: cleanCity,
      pincode: cleanPin,
      latitude: dropLat,
      longitude: dropLng,
      isDefault: addresses.length === 0,
    });
    setHouseLine('');
    setStreet('');
    setLocality('');
    setCity('');
    setPincode('');
    finishWithOptionalCheckout();
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div
        className={`modal-sheet ${adding ? 'modal-sheet-map' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={adding ? 'Confirm Delivery Location' : 'Select Delivery Location'}
      >
        <div className="modal-handle" aria-hidden="true" />

        <div className="modal-sheet-header">
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
              {adding ? 'Confirm Delivery Location' : 'Select Delivery Location'}
            </h3>
            {adding && cart.length > 0 && (
              <div style={{ fontSize: 12, color: 'var(--secondary-text)', marginTop: 2 }}>
                {cart.reduce((s, i) => s + i.quantity, 0)} item(s) saved in your cart
              </div>
            )}
          </div>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={close}
            aria-label="Close location modal"
          >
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
                    finishWithOptionalCheckout();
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
          <form onSubmit={handleSave} className="modal-map-form">
            <DeliveryLocationMap
              interactive
              height={220}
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

            <div className="chips-row scroll-mobile">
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
                type="tel"
                inputMode="tel"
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
                inputMode="numeric"
                maxLength={6}
                placeholder="Pincode *"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <div className="modal-sticky-actions">
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={() => setAdding(false)}
              >
                Saved
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>
                Save &amp; Continue
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
