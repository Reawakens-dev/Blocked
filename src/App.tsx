/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Check, Copy, RotateCw, ShieldAlert } from 'lucide-react';

interface DiagnosticDetails {
  host: string;
  path: string;
  timestampUtc: string;
  ip: string | null;
  incidentId: string | null;
  reason: string | null;
}

function formatUtcTimestamp(date: Date): string {
  const iso = date.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`;
}

export default function App() {
  const [copied, setCopied] = useState(false);

  const details = useMemo<DiagnosticDetails>(() => {
    const now = new Date();
    if (typeof window === 'undefined') {
      return {
        host: 'unavailable',
        path: '/',
        timestampUtc: formatUtcTimestamp(now),
        ip: null,
        incidentId: null,
        reason: null,
      };
    }

    const params = new URLSearchParams(window.location.search);
    const sanitizeParam = (key: string): string | null => {
      const value = params.get(key)?.trim();
      return value ? value.slice(0, 128) : null;
    };

    return {
      host: window.location.hostname || 'localhost',
      path: window.location.pathname || '/',
      timestampUtc: formatUtcTimestamp(now),
      ip: sanitizeParam('ip'),
      incidentId: sanitizeParam('ray') || sanitizeParam('id'),
      reason: sanitizeParam('reason'),
    };
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  const handleCopySummary = async () => {
    const lines = [
      'CrowdSec Detection — Access Blocked (HTTP 403)',
      `Host: ${details.host}`,
      `Path: ${details.path}`,
      `Timestamp: ${details.timestampUtc}`,
      ...(details.ip ? [`Client IP: ${details.ip}`] : []),
      ...(details.incidentId ? [`Reference ID: ${details.incidentId}`] : []),
      ...(details.reason ? [`Detection Reason: ${details.reason}`] : []),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = lines.join('\n');
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const diagnosticRows: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Enforcement Engine', value: 'CrowdSec Detection' },
    { label: 'Target Host', value: details.host, mono: true },
    { label: 'Requested Path', value: details.path, mono: true },
    { label: 'Timestamp', value: details.timestampUtc, mono: true },
    ...(details.ip ? [{ label: 'Client IP', value: details.ip, mono: true }] : []),
    ...(details.incidentId ? [{ label: 'Reference ID', value: details.incidentId, mono: true }] : []),
    ...(details.reason ? [{ label: 'Triggered Rule', value: details.reason }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between px-4 py-8 sm:px-8 sm:py-12">
      <main className="w-full max-w-3xl mx-auto my-auto bg-white border border-slate-200 rounded-xl shadow-xs">
        <div className="p-6 sm:p-10">
          {/* Header status line */}
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 mb-6">
            <span className="inline-flex items-center gap-2 font-medium text-red-700">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Access Blocked</span>
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>CrowdSec Detection</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-slate-500">HTTP 403</span>
          </div>

          {/* Primary block statement */}
          <h1
            className="text-2xl sm:text-4xl font-semibold tracking-tight text-slate-900 mb-4 max-w-2xl"
            style={{ textWrap: 'balance' }}
          >
            You have been blocked by CrowdSec detection
          </h1>

          <p className="text-base leading-relaxed text-slate-600 max-w-2xl mb-8">
            Automated security analysis detected suspicious or high-risk traffic patterns associated
            with your connection. Access to this site has been restricted to protect the service.
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 active:bg-slate-950 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Retry Access</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>Copied Summary</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>Copy Diagnostic Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Request diagnostics */}
        <div className="border-t border-slate-200 px-6 py-6 sm:px-10">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Request Details</h2>
          <dl className="divide-y divide-slate-100 text-sm">
            {diagnosticRows.map((row) => (
              <div
                key={row.label}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6"
              >
                <dt className="text-slate-500 shrink-0">{row.label}</dt>
                <dd
                  className={`text-slate-900 break-all sm:text-right ${
                    row.mono ? 'font-mono tabular-nums text-[13px]' : 'font-medium'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Remediation guidance */}
        <div className="border-t border-slate-200 px-6 py-6 sm:px-10 bg-slate-50/60 rounded-b-xl">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">What you can do</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="font-medium text-slate-900 mb-1">01. Wait and retry</p>
              <p className="text-slate-600 leading-relaxed">
                Most CrowdSec detections apply temporary bans that lift automatically once traffic
                returns to normal.
              </p>
            </div>
            <div>
              <p className="font-medium text-slate-900 mb-1">02. Check your network</p>
              <p className="text-slate-600 leading-relaxed">
                Disable shared VPNs, proxies, or automated tools that may share an IP address with
                flagged activity.
              </p>
            </div>
            <div>
              <p className="font-medium text-slate-900 mb-1">03. Contact the owner</p>
              <p className="text-slate-600 leading-relaxed">
                If you believe this block is a false positive, copy the diagnostic summary above and
                share it with the site administrator.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-3xl mx-auto mt-8 text-center text-xs text-slate-500">
        <span>Protected by CrowdSec</span>
        <span className="mx-2 text-slate-300" aria-hidden="true">
          ·
        </span>
        <span>Static Edge Response</span>
      </footer>
    </div>
  );
}
