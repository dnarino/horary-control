import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { Download, FileText, FileSpreadsheet, FileCode } from 'lucide-react';

export function ExportWidget() {
  const [exporting, setExporting] = useState(null);

  const handleExport = (type) => {
    setExporting(type);
    // Simulate network/generation delay
    setTimeout(() => {
      setExporting(null);
      alert(`Simulated: Your ${type} report has been downloaded.`);
    }, 1500);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle><Download className="w-4 h-4 text-brand-primary" /> Export Engine</CardTitle>
      </CardHeader>
      <div className="flex-1 flex flex-col gap-4 mt-2">
        <p className="text-sm text-slate-500 mb-2">
          Generate comprehensive reports of your logged hours for payroll or personal records.
        </p>

        <Button 
          variant="outline" 
          className="justify-start border-slate-200" 
          onClick={() => handleExport('PDF')}
          disabled={exporting !== null}
        >
          <FileText className="w-4 h-4 mr-3 text-red-500" />
          {exporting === 'PDF' ? 'Generating PDF...' : 'Export as PDF Document'}
        </Button>

        <Button 
          variant="outline" 
          className="justify-start border-slate-200" 
          onClick={() => handleExport('CSV')}
          disabled={exporting !== null}
        >
          <FileSpreadsheet className="w-4 h-4 mr-3 text-green-600" />
          {exporting === 'CSV' ? 'Generating CSV...' : 'Export as CSV Spreadsheet'}
        </Button>
        
        <Button 
          variant="outline" 
          className="justify-start border-slate-200" 
          onClick={() => handleExport('Markdown')}
          disabled={exporting !== null}
        >
          <FileCode className="w-4 h-4 mr-3 text-slate-700" />
          {exporting === 'Markdown' ? 'Generating Markdown...' : 'Export as Markdown Text'}
        </Button>
      </div>
    </Card>
  );
}
