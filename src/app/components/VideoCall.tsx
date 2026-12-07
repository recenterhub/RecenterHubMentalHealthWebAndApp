import React, { useState, useEffect, useRef } from 'react';
import { projectId } from '../utils/supabase/info';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Users, Settings, Monitor, MessageSquare, Lock } from 'lucide-react';
import { PremiumModal } from './PremiumModal';

interface VideoCallProps {
  session: any;
}

export function VideoCall({ session }: VideoCallProps) {
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callType, setCallType] = useState<'one-on-one' | 'group' | null>(null);
  const [inCall, setInCall] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [selectedMicrophone, setSelectedMicrophone] = useState('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    checkPremiumStatus();
    fetchUpcomingSessions();
    getMediaDevices();
  }, [session]);

  const checkPremiumStatus = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6291effd/user-profile`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setIsPremium(data?.user?.isPremium || false);
      }
    } catch (error) {
      console.error('Error fetching premium status:', error);
    }
  };

  const fetchUpcomingSessions = async () => {
    // Mock upcoming sessions - in real app, fetch from backend
    setUpcomingSessions([
      {
        id: 1,
        therapist: 'Dr. Sarah Johnson',
        date: '2026-03-27',
        time: '10:00 AM',
        duration: '50 min',
        type: 'one-on-one',
        specialty: 'Depression & Anxiety'
      },
      {
        id: 2,
        therapist: 'Group Session - Anxiety Support',
        date: '2026-03-28',
        time: '3:00 PM',
        duration: '60 min',
        type: 'group',
        participants: 8
      },
    ]);
  };

  const getMediaDevices = async () => {
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      setDevices(deviceList);
      
      const videoDevice = deviceList.find(d => d.kind === 'videoinput');
      const audioDevice = deviceList.find(d => d.kind === 'audioinput');
      
      if (videoDevice) setSelectedCamera(videoDevice.deviceId);
      if (audioDevice) setSelectedMicrophone(audioDevice.deviceId);
    } catch (error) {
      console.error('Error getting media devices:', error);
    }
  };

  const startCall = async (type: 'one-on-one' | 'group') => {
    if (!isPremium) {
      setShowPremiumModal(true);
      return;
    }

    setCallType(type);
    
    try {
      const constraints: MediaStreamConstraints = {
        video: selectedCamera ? { deviceId: selectedCamera } : true,
        audio: selectedMicrophone ? { deviceId: selectedMicrophone } : true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      setInCall(true);
      
      // In a real app, establish WebRTC connection here
      console.log('Starting call with type:', type);
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Failed to access camera/microphone. Please check your permissions.');
    }
  };

  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    setInCall(false);
    setCallType(null);
    setIsVideoOn(true);
    setIsAudioOn(true);
    setIsScreenSharing(false);
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        
        // Replace video track with screen share
        const screenTrack = screenStream.getVideoTracks()[0];
        if (localStreamRef.current) {
          const sender = localStreamRef.current.getVideoTracks()[0];
          localStreamRef.current.removeTrack(sender);
          localStreamRef.current.addTrack(screenTrack);
          
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStreamRef.current;
          }
        }
        
        setIsScreenSharing(true);
        
        screenTrack.onended = () => {
          setIsScreenSharing(false);
          // Restore camera in real app
        };
      } else {
        setIsScreenSharing(false);
        // Restore camera in real app
      }
    } catch (error) {
      console.error('Error sharing screen:', error);
    }
  };

  if (!inCall) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl text-gray-900 mb-2">Video & Audio Calls</h1>
          <p className="text-gray-600">
            Connect with licensed professionals through secure, high-quality video and audio calls
          </p>
        </div>

        {/* Premium Notice */}
        {!isPremium && (
          <div className="mb-8 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Feature</h3>
                <p className="text-gray-700 mb-4">
                  Video and audio calls are available exclusively for Premium members. Upgrade now to access 
                  secure, high-quality real-time sessions with licensed professionals.
                </p>
                <button
                  onClick={() => setShowPremiumModal(true)}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                >
                  Upgrade to Premium
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Call Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border-2 border-gray-200 p-8 hover:border-emerald-500 transition-all">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <Video className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">One-on-One Session</h3>
            <p className="text-gray-600 mb-6">
              Private video or audio session with your therapist. Secure, confidential, and focused on your needs.
            </p>
            <ul className="space-y-2 mb-6 text-sm text-gray-700">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                <span>HD video and crystal clear audio</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                <span>Screen sharing capability</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                <span>Session recording (with consent)</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                <span>End-to-end encryption</span>
              </li>
            </ul>
            <button
              onClick={() => startCall('one-on-one')}
              className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold flex items-center justify-center space-x-2"
            >
              <Video className="w-5 h-5" />
              <span>Start One-on-One Call</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border-2 border-gray-200 p-8 hover:border-purple-500 transition-all">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Group Session</h3>
            <p className="text-gray-600 mb-6">
              Join group therapy or support sessions. Connect with others facing similar challenges.
            </p>
            <ul className="space-y-2 mb-6 text-sm text-gray-700">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                <span>Up to 12 participants</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                <span>Moderated by licensed professional</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                <span>Group chat and reactions</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                <span>Safe and supportive environment</span>
              </li>
            </ul>
            <button
              onClick={() => startCall('group')}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold flex items-center justify-center space-x-2"
            >
              <Users className="w-5 h-5" />
              <span>Join Group Session</span>
            </button>
          </div>
        </div>

        {/* Upcoming Sessions */}
        {isPremium && upcomingSessions.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Upcoming Sessions</h3>
            <div className="space-y-4">
              {upcomingSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 ${session.type === 'group' ? 'bg-purple-100' : 'bg-emerald-100'} rounded-full flex items-center justify-center`}>
                      {session.type === 'group' ? (
                        <Users className={`w-6 h-6 ${session.type === 'group' ? 'text-purple-600' : 'text-emerald-600'}`} />
                      ) : (
                        <Video className="w-6 h-6 text-emerald-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{session.therapist}</h4>
                      <p className="text-sm text-gray-600">
                        {session.date} at {session.time} • {session.duration}
                      </p>
                      {session.specialty && (
                        <p className="text-xs text-gray-500">{session.specialty}</p>
                      )}
                      {session.participants && (
                        <p className="text-xs text-gray-500">{session.participants} participants</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => startCall(session.type)}
                    className={`px-4 py-2 ${session.type === 'group' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white rounded-lg transition-colors`}
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Lock className="w-6 h-6" />}
            title="Secure & Private"
            description="End-to-end encrypted calls with HIPAA-compliant security"
          />
          <FeatureCard
            icon={<Video className="w-6 h-6" />}
            title="HD Quality"
            description="High-definition video and crystal clear audio for the best experience"
          />
          <FeatureCard
            icon={<Monitor className="w-6 h-6" />}
            title="Screen Sharing"
            description="Share your screen to discuss documents or resources with your therapist"
          />
        </div>

        {showPremiumModal && (
          <PremiumModal
            isOpen={showPremiumModal}
            onClose={() => setShowPremiumModal(false)}
            session={session}
            onUpgradeSuccess={() => {
              setShowPremiumModal(false);
              checkPremiumStatus();
            }}
          />
        )}
      </div>
    );
  }

  // In-call interface
  return (
    <div className="fixed inset-0 bg-gray-900 z-50">
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-white font-semibold">
              {callType === 'group' ? 'Group Session' : 'One-on-One Session'}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300 text-sm">00:00</span>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-gray-300 hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Area */}
        <div className="flex-1 relative bg-black">
          {/* Remote Video (Main) */}
          <div className="w-full h-full flex items-center justify-center">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-4 mx-auto">
                  <span className="text-3xl text-white">👨‍⚕️</span>
                </div>
                <p className="text-white text-lg">Waiting for therapist to join...</p>
              </div>
            </div>
          </div>

          {/* Local Video (PIP) */}
          <div className="absolute bottom-24 right-6 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!isVideoOn && (
              <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">
                  <span className="text-2xl">😊</span>
                </div>
              </div>
            )}
          </div>

          {/* Group participants (if group call) */}
          {callType === 'group' && (
            <div className="absolute top-4 right-4 bg-gray-800/90 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <Users className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-semibold">Participants (3)</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-xs text-gray-300">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>You</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-300">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Dr. Sarah Johnson</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-300">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Anonymous User</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-gray-800 px-6 py-6">
          <div className="flex items-center justify-center space-x-4">
            <button
              onClick={toggleVideo}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                isVideoOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isVideoOn ? (
                <Video className="w-6 h-6 text-white" />
              ) : (
                <VideoOff className="w-6 h-6 text-white" />
              )}
            </button>

            <button
              onClick={toggleAudio}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                isAudioOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isAudioOn ? (
                <Mic className="w-6 h-6 text-white" />
              ) : (
                <MicOff className="w-6 h-6 text-white" />
              )}
            </button>

            <button
              onClick={toggleScreenShare}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                isScreenSharing ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              <Monitor className="w-6 h-6 text-white" />
            </button>

            <button className="w-14 h-14 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors">
              <MessageSquare className="w-6 h-6 text-white" />
            </button>

            <button
              onClick={endCall}
              className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-colors"
            >
              <PhoneOff className="w-6 h-6 text-white" />
            </button>
          </div>

          <div className="flex items-center justify-center space-x-6 mt-4 text-xs text-gray-400">
            <span>{isVideoOn ? 'Camera On' : 'Camera Off'}</span>
            <span>{isAudioOn ? 'Mic On' : 'Mic Off'}</span>
            {isScreenSharing && <span className="text-emerald-400">Screen Sharing</span>}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="absolute right-6 top-20 bg-gray-800 rounded-lg shadow-2xl p-6 w-80 border border-gray-700">
            <h3 className="text-white font-bold mb-4">Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Camera</label>
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded px-3 py-2 text-sm"
                >
                  {devices.filter(d => d.kind === 'videoinput').map(device => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.label || 'Camera'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-300 mb-2 block">Microphone</label>
                <select
                  value={selectedMicrophone}
                  onChange={(e) => setSelectedMicrophone(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded px-3 py-2 text-sm"
                >
                  {devices.filter(d => d.kind === 'audioinput').map(device => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.label || 'Microphone'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4 text-emerald-600">
        {icon}
      </div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}