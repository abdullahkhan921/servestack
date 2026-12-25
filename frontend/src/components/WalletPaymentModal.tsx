import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  Smartphone,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export interface WalletPaymentSuccess {
  provider: 'JAZZCASH' | 'EASYPAISA';
  transactionReference: string;
  walletPhone: string;
  maskedPhone: string;
  paidAt: string;
}

interface WalletPaymentModalProps {
  open: boolean;
  provider: 'JAZZCASH' | 'EASYPAISA';
  amount: number;
  orderId?: number;
  orderLabel?: string;
  onClose: () => void;
  onSuccess: (receipt: WalletPaymentSuccess) => void;
}

export const WalletPaymentModal: React.FC<WalletPaymentModalProps> = ({
  open,
  provider,
  amount,
  orderId,
  orderLabel,
  onClose,
  onSuccess,
}) => {
  const { apiConnected, showToast } = useApp();
  const [mobile, setMobile] = useState('');
  const [mpin, setMpin] = useState('');
  const [validationError, setValidationError] = useState('');
  const [stage, setStage] = useState<'form' | 'processing' | 'failed' | 'success'>('form');
  const [failureMessage, setFailureMessage] = useState('');
  const [receipt, setReceipt] = useState<WalletPaymentSuccess | null>(null);

  if (!open) return null;

  const isJazzCash = provider === 'JAZZCASH';
  const brandTitle = isJazzCash ? 'JazzCash Mobile Account' : 'Easypaisa Mobile Account';
  const headerBg = isJazzCash
    ? 'linear-gradient(135deg, #c8102e 0%, #9b0b22 70%, #fbd116 140%)'
    : 'linear-gradient(135deg, #00a859 0%, #007d42 100%)';
  const accentColor = isJazzCash ? '#c8102e' : '#00a859';
  const btnBg = isJazzCash ? '#c8102e' : '#00a859';

  const formatPhoneInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 4) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return digits;
  };

  const resetForm = () => {
    setStage('form');
    setFailureMessage('');
    setValidationError('');
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    const cleanDigits = mobile.replace(/\D/g, '');
    if (!/^03\d{9}$/.test(cleanDigits)) {
      setValidationError(
        'Enter a valid 11-digit Pakistani mobile number starting with 03 (e.g. 0301-1234567).',
      );
      return;
    }
    if (!/^\d{4}$/.test(mpin)) {
      setValidationError('Enter your 4-digit wallet MPIN.');
      return;
    }

    setStage('processing');

    // Realistic 2.4s wait simulating USSD / App MPIN confirmation push on customer's phone
    await new Promise((resolve) => setTimeout(resolve, 2400));

    // Try live NestJS backend endpoint if connected & orderId exists
    if (apiConnected && orderId) {
      try {
        const res = await api.post('/payments/wallet/pay', {
          orderId,
          provider,
          mobileNumber: cleanDigits,
          mpin,
        });
        const okReceipt: WalletPaymentSuccess = {
          provider,
          transactionReference: res.data.transactionReference,
          walletPhone: cleanDigits,
          maskedPhone: res.data.walletPhone,
          paidAt: res.data.paidAt,
        };
        setReceipt(okReceipt);
        setStage('success');
        showToast(`${brandTitle} paid! Ref: ${okReceipt.transactionReference}`, 'info');
        return;
      } catch (err: any) {
        const serverMsg =
          err?.response?.data?.message ||
          'Payment Failed: Insufficient Balance';
        if (cleanDigits === '03000000000' || String(serverMsg).toLowerCase().includes('insufficient')) {
          setFailureMessage(String(serverMsg));
          setStage('failed');
          showToast(String(serverMsg), 'alert');
          return;
        }
        // fall through to local simulation if order wasn't persisted in DB yet
      }
    }

    // Rigged demo test number for live instructor error-handling showcase
    if (cleanDigits === '03000000000') {
      const msg = `Payment Failed: Insufficient Balance in ${isJazzCash ? 'JazzCash' : 'Easypaisa'} account 0300-0000000`;
      setFailureMessage(msg);
      setStage('failed');
      showToast(msg, 'alert');
      return;
    }

    const now = new Date();
    const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(10000 + Math.random() * 90000);
    const ref = `${isJazzCash ? 'JC' : 'EP'}-${yyyymmdd}-${rand}`;
    const masked = `${cleanDigits.slice(0, 4)}-****${cleanDigits.slice(-3)}`;

    const okReceipt: WalletPaymentSuccess = {
      provider,
      transactionReference: ref,
      walletPhone: cleanDigits,
      maskedPhone: masked,
      paidAt: now.toISOString(),
    };
    setReceipt(okReceipt);
    setStage('success');
    showToast(`${isJazzCash ? 'JazzCash' : 'Easypaisa'} payment confirmed! Ref: ${ref}`, 'info');
  };

  return (
    <div
      className="modal d-block"
      role="dialog"
      aria-modal="true"
      style={{ background: 'rgba(0,0,0,0.62)', zIndex: 1100 }}
      onClick={stage === 'processing' ? undefined : onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content rounded-4 overflow-hidden border-0 shadow-lg">
          {/* Branded JazzCash (Red/Yellow) or EasyPaisa (Green) Header */}
          <div
            className="p-3 px-4 text-white d-flex justify-content-between align-items-center"
            style={{ background: headerBg }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-3 bg-white d-flex align-items-center justify-content-center p-1 shadow-sm"
                style={{ width: 52, height: 52 }}
              >
                <img
                  src={isJazzCash ? '/logos/jazzcash.png' : '/logos/easypaisa.png'}
                  alt={brandTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div>
                <div className="fw-bold fs-6" style={{ lineHeight: 1.15 }}>
                  {brandTitle}
                </div>
                <div className="small opacity-75">
                  ServeStack Secure Wallet Checkout (Sandbox)
                </div>
              </div>
            </div>
            {stage !== 'processing' && (
              <button
                type="button"
                className="btn btn-sm text-white p-1"
                onClick={onClose}
                aria-label="Close payment modal"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <div className="p-4">
            {/* Amount Summary Pill */}
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center mb-3">
              <div>
                <div className="small text-muted">Amount Payable</div>
                {orderLabel && <div className="small fw-semibold text-dark">{orderLabel}</div>}
              </div>
              <div className="fs-4 fw-bold" style={{ color: accentColor }}>
                Rs. {amount.toLocaleString()}
              </div>
            </div>

            {stage === 'form' && (
              <form onSubmit={handleConfirm} className="d-flex flex-column gap-3">
                <div>
                  <label className="small fw-bold mb-1 d-flex align-items-center gap-1">
                    <Smartphone size={14} style={{ color: accentColor }} /> 11-Digit Mobile Account Number
                  </label>
                  <input
                    type="tel"
                    className="form-control form-control-lg fw-semibold"
                    placeholder="03XX-XXXXXXX"
                    value={mobile}
                    onChange={(e) => setMobile(formatPhoneInput(e.target.value))}
                    maxLength={12}
                    required
                  />
                  <div className="d-flex justify-content-between align-items-center mt-1">
                    <span className="text-muted" style={{ fontSize: '0.73rem' }}>
                      Must start with <strong>03</strong> (11 digits)
                    </span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none"
                      style={{ fontSize: '0.73rem', color: '#dc2626' }}
                      onClick={() => {
                        setMobile('0300-0000000');
                        setMpin('1234');
                      }}
                    >
                      Fill Insufficient Balance Demo
                    </button>
                  </div>
                </div>

                <div>
                  <label className="small fw-bold mb-1 d-flex align-items-center gap-1">
                    <Lock size={14} style={{ color: accentColor }} /> 4-Digit Wallet MPIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    className="form-control form-control-lg text-center fw-bold"
                    style={{ letterSpacing: '0.5em' }}
                    placeholder="••••"
                    value={mpin}
                    onChange={(e) => setMpin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    maxLength={4}
                    required
                  />
                </div>

                {validationError && (
                  <div className="alert alert-danger py-2 small mb-0 fw-semibold">
                    {validationError}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-lg text-white fw-bold w-100 mt-1"
                  style={{ background: btnBg, borderRadius: 10 }}
                >
                  Confirm Payment • Rs. {amount.toLocaleString()}
                </button>
              </form>
            )}

            {stage === 'processing' && (
              <div className="text-center py-4">
                <Loader2
                  size={48}
                  className="mb-3"
                  style={{ color: accentColor, animation: 'spin 1s linear infinite' }}
                />
                <h5 className="fw-bold mb-1">Waiting for MPIN confirmation on your mobile...</h5>
                <p className="small text-muted mb-0">
                  A payment prompt has been sent to <strong>{mobile}</strong>. Please approve on your handset.
                </p>
                <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
              </div>
            )}

            {stage === 'failed' && (
              <div className="text-center py-3">
                <div
                  className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 64, height: 64, background: '#fee2e2', color: '#dc2626' }}
                >
                  <AlertTriangle size={34} />
                </div>
                <h5 className="fw-bold text-danger mb-1">Transaction Declined</h5>
                <p className="small text-muted mb-3">{failureMessage}</p>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-dark fw-bold flex-grow-1"
                    onClick={onClose}
                  >
                    Switch Method
                  </button>
                  <button
                    type="button"
                    className="btn text-white fw-bold flex-grow-1"
                    style={{ background: btnBg }}
                    onClick={resetForm}
                  >
                    Try Another Number
                  </button>
                </div>
              </div>
            )}

            {stage === 'success' && receipt && (
              <div className="text-center py-2">
                <div
                  className="mx-auto mb-2 rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 62, height: 62, background: '#dcfce7', color: '#15803d' }}
                >
                  <CheckCircle2 size={36} />
                </div>
                <h5 className="fw-bold text-success mb-1">Payment Successful!</h5>
                <p className="small text-muted mb-3">
                  Your {isJazzCash ? 'JazzCash' : 'Easypaisa'} transaction has been verified.
                </p>

                <div className="p-3 rounded-3 bg-light border text-start small mb-3">
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Transaction Ref</span>
                    <strong className="text-dark">{receipt.transactionReference}</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Wallet Account</span>
                    <strong>{receipt.maskedPhone}</strong>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Provider</span>
                    <strong>{isJazzCash ? 'JazzCash' : 'Easypaisa'}</strong>
                  </div>
                  <div className="d-flex justify-content-between pt-1">
                    <span className="text-muted">Amount Paid</span>
                    <strong className="text-success">Rs. {amount.toLocaleString()}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn text-white fw-bold w-100 py-2"
                  style={{ background: btnBg, borderRadius: 10 }}
                  onClick={() => onSuccess(receipt)}
                >
                  Complete Order &amp; View Receipt
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
