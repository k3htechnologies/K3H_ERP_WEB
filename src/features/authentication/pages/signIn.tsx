import { useEffect, useState } from 'react'
import { useToast } from '@/core/hooks/useToast';
import { ToastContainer } from '@/ui/components/Toast';
import { Input } from '@/ui/components/forms/Input';
import { Button } from '@/ui/components/forms/Button';
import appLogo from '@/assets/images/appLogo.png'
import { authenticationService } from '@/features/authentication/services/AuthenticationService';
import * as E from 'fp-ts/Either';
import { runApiWithLoader } from '@/core/utils';
import { LocalStorageHelper } from '@/core/utils/localStorageHelper'
import { Loader } from '@/core/utils/loader';
import { useNavigate } from 'react-router-dom';
import baseClient from '@/core/config/baseClient';
import { Eye, EyeClosed, KeyIcon, Mail, Phone } from 'lucide-react';
import OrbitShowcase from '@/features/OrbitShowcase/OrbitShowcase';
import { sendEmail } from '@/core/utils/comman';

export function SignIn() {

    const [mobileNumber, setMobileNumber] = useState('')
    const [otp, setOtp] = useState('')
    const [step, setStep] = useState<'mobile' | 'otp' | 'mpin'>('mobile')
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [isVerified, setIsVerified] = useState(false)
    const { toasts, removeToast, showSuccess, showError, addToast } = useToast()
    const [resendTimer, setResendTimer] = useState(0);
    const navigate = useNavigate();
    const [showMpin, setShowMpin] = useState(false);


    useEffect(() => {
        if (resendTimer <= 0) return;

        const interval = setInterval(() => {
            setResendTimer((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [resendTimer]);

    //#region  SEND OTP
    const handleSendOTP = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                if (mobileNumber.length !== 10) {
                    showError('Invalid Mobile Number', 'Please enter a valid 10-digit mobile number')
                    return
                }

                try {
                    const response = await authenticationService.apicallIsValidMobileNumber(mobileNumber)

                    if (E.isRight(response)) {

                        const msg = response.right.SuccessMessage?.[0] ?? "";

                        if (msg.toLowerCase().includes("otp")) {

                            setStep("otp");

                            setResendTimer(60);

                            showSuccess('OTP Sent', response.right.SuccessMessage?.[0]);
                        }

                        else if (msg.toLowerCase().includes("mpin")) {

                            setStep("mpin");

                            showSuccess('MPIN', response.right.SuccessMessage?.[0]);
                        }
                        else {
                            setStep("otp");
                        }

                    } else {

                        showError('Failed', response.left.message);

                    }
                } catch (err: any) {

                    showError('Connection Error', err.message);

                }
            },
            undefined,
            (error: any) => {
                addToast({ type: 'error', title: error.message })
            },
            undefined,
            'Send OTP'
        ) // ✅ Properly closed
    }
    //#endregion

    //#region VERIFY OTP
    const handleVerifyOTP = async () => {
        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {

                if (otp.length !== 4) {
                    showError('Invalid OTP', 'Please enter a valid 4-digit OTP')
                    return
                }

                const response = await authenticationService.apicallIsValidOTP(mobileNumber, otp, step)

                if (E.isRight(response)) {

                    const employeeData = response.right.Data;

                    // ============================================================================
                    // ✅ STORE EMPLOYEE DATA INTO LOCAL STORAGE
                    // ============================================================================

                    LocalStorageHelper.storeEmployeeData(employeeData);

                    baseClient.setToken(employeeData[0].Token);

                    showSuccess('Login Successful', `Welcome, ${employeeData[0].FullName}`);

                    setIsVerified(true);

                    navigate('/dashboard');

                } else {
                    showError('Invalid OTP', response.left.message)
                }

            },
            undefined,
            (error: any) => {

                addToast({ type: 'error', title: error.message });
            },
            undefined,
            'Verify OTP'
        )
    }
    //#endregion

    //#region RESEND OTP
    const handleResendOTP = async () => {

        await runApiWithLoader(
            setIsLoading,
            setLoadingMessage,
            async () => {


                setOtp('');

                const response = await authenticationService.apicallIsValidMobileNumber(mobileNumber);

                if (E.isRight(response)) {

                    setResendTimer(60);


                    showSuccess('OTP Resent', response.right.SuccessMessage?.[0]);

                } else {

                    showError('Failed', response.left.message);
                }

            },
            undefined,

            (error: any) => {

                addToast({ type: 'error', title: error.message });
            },

            undefined,
            'Resend OTP'
        )
    }
    //#endregion

    return (
        <>
            <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
            <div className="relative h-screen flex flex-col justify-center bg-[#FAF8FF] overflow-hidden">
                {/* Top-Left Big Circle */}
                <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-indigo-100/80 pointer-events-none" />

                {/* Bottom-Right Big Circle */}
                <div className="absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-indigo-100/80 pointer-events-none" />

                {/* Top-Right Small Rounded Square */}
                <div className="absolute top-28 right-44 w-7 h-7 rounded-lg bg-indigo-100/50 pointer-events-none" />

                {/* Bottom-Left Small Rounded Square */}
                <div className="absolute bottom-24 left-14 w-7 h-7 rounded-lg bg-indigo-100/50 pointer-events-none" />


                {/* Main Centered Container */}
                <div className="relative z-10 w-full max-w-8xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-center items-center gap-20 md:gap-34 lg:gap-44 xl:gap-64">
                    {/* Left Element */}
                    <div className="hidden md:flex md:w-auto justify-center">
                        <div>
                            <OrbitShowcase logo={appLogo} />
                        </div>
                    </div>

                    {/* Right Login Card */}
                    <div className="w-full md:w-[452px] flex justify-center">
                        <Loader loading={isLoading} title={loadingMessage}>  <div></div>
                        </Loader>
                        <div
                            style={{
                                minHeight: '100vh',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '16px',
                            }}
                        >
                            <div
                                style={{
                                    width: '100%',
                                    maxWidth: '420px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    borderRadius: '20px',
                                    padding: '40px',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                }}
                            >
                                {step === 'mobile' && (
                                    <form onSubmit={(e) => { e.preventDefault(); handleSendOTP() }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>

                                            <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#1a1a1a' }}>Welcome !</h1>
                                            <p className='text-gray-500 text-sm'>Enter details to get started</p>
                                        </div>

                                        <Input
                                            autoFocus
                                            type="tel"
                                            label="Mobile Number"
                                            placeholder="Enter Mobile Number"
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                            maxLength={10}
                                            variant="filled"
                                            fullWidth
                                            leftIcon={
                                                <span style={{
                                                    color: '#6b7280',
                                                    fontWeight: 500,
                                                    fontSize: '16px',
                                                    userSelect: 'none'
                                                }}>
                                                    +91
                                                </span>
                                            }
                                        />

                                        <Button
                                            onClick={handleSendOTP}
                                            type="submit"
                                            disabled={isLoading || mobileNumber.length !== 10}
                                            loading={isLoading}
                                            loadingText="Sending"
                                            size="lg"
                                            variant="solid"
                                            color="primary"
                                            fullWidth
                                            style={{ marginTop: '20px' }}
                                        >
                                            Send OTP
                                        </Button>
                                    </form>
                                )}

                                {step === 'otp' && (
                                    <form onSubmit={(e) => { e.preventDefault(); handleVerifyOTP() }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
                                            <img
                                                src={appLogo}
                                                alt="App Logo"
                                                style={{ height: '80px', objectFit: 'contain', marginBottom: '16px' }}
                                            />
                                            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a1a' }}>Verify OTP</h2>
                                            <p style={{ color: '#6b7280', fontSize: '16px' }}>Sent to +91 {mobileNumber}</p>
                                        </div>

                                        <Input
                                            autoFocus
                                            type={showMpin ? "text" : "password"}
                                            placeholder="Enter OTP"
                                            leftIcon={<KeyIcon />}
                                            rightIcon={
                                                <button
                                                    type="button"
                                                    onClick={() => setShowMpin((prev) => !prev)}
                                                >
                                                    {showMpin ? <Eye className='h-5 w-5' /> : <EyeClosed className='h-5 w-5' />}
                                                </button>
                                            }
                                            value={otp}
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            data-testid="otp-input"
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 4)
                                                setOtp(value);
                                            }}
                                        />



                                        <Button
                                            data-testid="verify-otp-btn"
                                            onClick={handleVerifyOTP}
                                            type="submit"
                                            disabled={isLoading || isVerified || otp.length !== 4}
                                            loading={isLoading}
                                            loadingText="Verifying"
                                            size="lg"
                                            variant="solid"
                                            color="primary"
                                            fullWidth
                                            style={{ marginTop: '20px' }}
                                        >
                                            Verify OTP
                                        </Button>


                                        <div style={{ textAlign: 'center', marginTop: '16px' }}>
                                            <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>
                                                Didn’t receive the code?
                                            </p>
                                            {resendTimer > 0 ? (
                                                <p style={{ color: '#9ca3af', fontSize: '14px' }}>
                                                    Resend OTP in {resendTimer}s
                                                </p>
                                            ) : (
                                                <div className="flex justify-center">
                                                    <Button
                                                        onClick={handleResendOTP}
                                                        disabled={isLoading}
                                                        variant="link"
                                                        color="primary"
                                                        size="sm"
                                                    >
                                                        Resend OTP
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </form>
                                )}

                                {step === 'mpin' && (
                                    <form onSubmit={(e) => { e.preventDefault(); handleVerifyOTP() }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
                                            <img
                                                src={appLogo}
                                                alt="App Logo"
                                                style={{ height: '80px', objectFit: 'contain', marginBottom: '16px' }}
                                            />
                                            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a1a' }}>Verify MPIN</h2>
                                        </div>

                                        <Input
                                            autoFocus
                                            type={showMpin ? "text" : "password"}
                                            placeholder="Enter MPIN"
                                            leftIcon={<KeyIcon />}
                                            rightIcon={
                                                <button
                                                    type="button"
                                                    onClick={() => setShowMpin((prev) => !prev)}
                                                >
                                                    {showMpin ? <Eye className='h-5 w-5' /> : <EyeClosed className='h-5 w-5' />}
                                                </button>
                                            }
                                            value={otp}
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            data-testid="otp-input"
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                                                setOtp(value);
                                            }}
                                        />

                                        <Button
                                            data-testid="verify-otp-btn"
                                            onClick={handleVerifyOTP}
                                            type="submit"
                                            disabled={isLoading || isVerified || otp.length !== 4}
                                            loading={isLoading}
                                            loadingText="Verifying"
                                            size="lg"
                                            variant="solid"
                                            color="primary"
                                            fullWidth
                                            style={{ marginTop: '20px' }}
                                        >
                                            Verify MPIN
                                        </Button>

                                    </form>
                                )}

                                <div
                                    style={{
                                        marginTop: '40px',
                                        textAlign: 'center',
                                        paddingTop: '24px',
                                        borderTop: '1px solid #e5e7eb',
                                    }}
                                >
                                    <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>
                                        Need help? Contact our support
                                    </p>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', color: '#6b7280' }}>
                                        <span
                                            className="flex items-center gap-1 cursor-pointer hover:underline"
                                            onClick={() => sendEmail("it@hrishabraj.com")}
                                        >
                                            <Mail className="w-4 h-4" />
                                            it@hrishabraj.com
                                        </span>

                                        <span className="flex items-center gap-1">
                                            <Phone className="w-4 h-4" />
                                            +91 9594518028
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl bg-gray-100 px-5 py-4">
                                    <h3 className="mb-2 text-sm font-semibold text-slate-800">
                                        Important Tips -
                                    </h3>

                                    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-gray-600">
                                        <li>
                                            Do not share your{" "} <span className="font-bold text-black-600">OTP</span> {" "}or{" "}  <span className="font-bold text-black-600">MPIN</span> {" "}with anyone.
                                        </li>
                                        <li>
                                            Always keep your login credentials confidential.
                                        </li>
                                        <li>
                                            The IT Team will never ask for your OTP or MPIN.
                                        </li>

                                    </ul>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <footer className="absolute bottom-4 left-0 right-0 z-10 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} K3H Technologies. All rights reserved.
                </footer>
            </div>
        </>
    )
}

export default SignIn
