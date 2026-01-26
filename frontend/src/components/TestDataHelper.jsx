import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, CheckCircle } from 'lucide-react';
import { SAMPLE_FLIGHTS, TEST_ACCOUNTS, TEST_INSTRUCTIONS } from '../constants/testData';

const TestDataHelper = ({ isVisible, onFillCompensation }) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(null);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 max-w-md bg-white rounded-lg shadow-xl border border-gray-200 z-40">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50"
      >
        <span className="font-semibold text-gray-900">Test Data Helper</span>
        {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>

      {expanded && (
        <div className="border-t border-gray-200 max-h-96 overflow-y-auto">
          {/* Test Accounts */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Test Accounts</h3>
            <div className="space-y-2">
              {TEST_ACCOUNTS.map((account, idx) => (
                <div key={idx} className="bg-gray-50 p-3 rounded-lg text-sm">
                  <p className="text-gray-600">Email: <span className="font-mono text-gray-900">{account.email}</span></p>
                  <p className="text-gray-600">Password: <span className="font-mono text-gray-900">{account.password}</span></p>
                  <button
                    onClick={() => copyToClipboard(account.email, `email-${idx}`)}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    {copied === `email-${idx}` ? (
                      <>
                        <CheckCircle className="w-3 h-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Flights */}
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Sample Flight Data</h3>
            <div className="space-y-2">
              {SAMPLE_FLIGHTS.map((flight, idx) => (
                <div key={idx} className="bg-blue-50 p-3 rounded-lg text-sm border border-blue-200">
                  <p className="font-semibold text-gray-900">{flight.flightNumber} - {flight.route}</p>
                  <p className="text-gray-700 text-xs mt-1">
                    Delay: <span className="font-semibold">{flight.delayMinutes} min</span>
                  </p>
                  <p className="text-gray-700 text-xs">
                    Type: <span className="font-semibold">{flight.compensationType}</span>
                  </p>
                  <p className="text-gray-700 text-xs">
                    Expected: <span className="font-semibold text-green-600">{flight.expectedAmount} FLY</span>
                  </p>
                  {onFillCompensation && (
                    <button
                      onClick={() => onFillCompensation(flight)}
                      className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 rounded"
                    >
                      Use This Flight
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestDataHelper;
