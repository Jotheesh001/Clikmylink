'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function getSessionId() {
  if (typeof window === 'undefined') return '';
  let sessionId = localStorage.getItem('shortlink_session_id');
  if (!sessionId) {
    sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('shortlink_session_id', sessionId);
  }
  return sessionId;
}

export default function GoPage() {
  const { token } = useParams() as { token: string };
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(8);
  const [loading, setLoading] = useState(true);

  // Countdown timer
  useEffect(() => {
    if (timer > 0) {
      const timeout = setTimeout(() => setTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(timeout);
    }
  }, [timer]);

  // Fetch the original URL
  useEffect(() => {
    if (!token) return;

    const fetchLink = async () => {
      const sessionId = getSessionId();
      try {
        const res = await axios.get(`/api/link/${token}?sessionId=${sessionId}`);
        setOriginalUrl(res.data.originalUrl);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching link:', err);
        if (err.response?.status === 404) {
          setError('Link not found or has expired.');
        } else {
          setError('An unexpected error occurred. Please try again later.');
        }
        setOriginalUrl(null);
      } finally {
        setLoading(false);
      }
    };

    fetchLink();
  }, [token]);

  // Load ad scripts
  useEffect(() => {
    const adPos = document.getElementsByClassName('landscape_ad_pos');
    const mobileAdId = 'vi_26074112381';
    const desktopAdId = 'vi_26074112387';
    const adId = window.innerWidth <= 480 ? mobileAdId : desktopAdId;

    for (let i = 0; i < adPos.length; i++) {
      adPos[i].innerHTML = `<div class="adsbyvli" data-ad-slot="${adId}"></div>`;
    }

    (window as any).vitag = (window as any).vitag || {};
    (window as any).vitag.displayInit = (window as any).vitag.displayInit || [];
    (window as any).vitag.displayInit.push(function () {
      if ((window as any).viAPItag) {
        (window as any).viAPItag.display(adId);
      }
    });

    ['vi_26074112381', 'vi_26074112388'].forEach((slot) => {
      (window as any).vitag.Init = (window as any).vitag.Init || [];
      (window as any).vitag.Init.push(function () {
        if ((window as any).viAPItag) {
          (window as any).viAPItag.display(slot);
        }
      });
    });
  }, []);

  // Show loading screen
  if (loading) {
    return (
      <>
        <Header />
        <div className="flex justify-center items-center min-h-[60vh] text-xl">Loading...</div>
        <Footer />
      </>
    );
  }

  // Error screen
  if (error && timer === 0) {
    return (
      <>
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Card className="p-8 text-center max-w-lg mx-auto mt-10">
            <div className="text-2xl mb-2">⚠️ {error}</div>
          </Card>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-[80vh] flex flex-col items-center justify-center pt-32 pb-16 bg-background">
        <Card className="w-full max-w-xl mx-auto p-0 shadow-lg">
          <div className="box-main">
            {/* Banner Ad */}
            <div className="banner banner-728x90">
              <div className="banner-inner">
                <div></div>
              </div>
            </div>

            {/* Top landscape ad */}
            <div className="expop">
              <div className="landscape_ad_pos" style={{ marginBottom: 20 }}></div>
            </div>

            {/* 300x250 ad */}
            <div className="expop">
              <div className="adsbyvli" style={{ width: 300, height: 250 }} data-ad-slot="vi_26074112381"></div>
            </div>

            <h4 className="text-xl font-semibold text-center mt-6 mb-2">Your link is almost ready.</h4>

            <div className="expop">
              <div id="imgAddDirectLink" style={{ textAlign: 'center', cursor: 'pointer' }}>
                <img src="https://shrinkme.io/b7g6PSH.png" alt="Advertisement" className="mx-auto" />
              </div>
            </div>

            <span className="countdown block text-center text-lg font-bold mt-4">
              <span className="timer text-2xl text-primary">{timer}</span>
              <br />Seconds
            </span>
            <h4 className="text-center text-red-500 mt-2">Click on the Counter if it STOPS</h4>

            {/* More ads */}
            <div className="expop mt-6">
              <div className="adsbyvli" style={{ width: 320, height: 100 }} data-ad-slot="vi_26074112388"></div>
            </div>

            <div className="expop mt-6">
              <div className="adsbyvli" style={{ width: 300, height: 250 }} data-ad-slot="vi_26074112381"></div>
            </div>

            {/* Get Link Button */}
            <div className="flex justify-center mt-4 mb-6" id="btnDiv">
              <Button
                asChild
                className={`btn btn-success btn-lg get-link scale-on-hover glow-on-hover transition-all duration-300 text-lg px-8 py-4 ${timer > 0 ? 'disabled opacity-60' : ''}`}
                disabled={timer > 0}
              >
                <a href={timer === 0 && originalUrl ? originalUrl : undefined} target="_blank" rel="noopener noreferrer">
                  {timer > 0 ? 'Please wait...' : 'Get Link'}
                </a>
              </Button>
            </div>

            <div className="expop">
              <div className="adsbyvli" style={{ width: 300, height: 250 }} data-ad-slot="vi_26074112381"></div>
            </div>
            <div className="myTestAd" style={{ height: 5, width: 5, position: 'absolute' }}></div>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
