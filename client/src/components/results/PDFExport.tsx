import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface PDFExportProps {
  elementId: string;
  filename?: string;
  isCompact?: boolean;
}

export function PDFExport({ elementId, filename = 'chat-rewind', isCompact = false }: PDFExportProps) {
  const [isExporting, setIsExporting] = React.useState(false);

  const exportToPDF = async () => {
    setIsExporting(true);
    
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        console.error('Element not found for PDF export');
        return;
      }

      // Temporarily modify styles for better PDF output
      const originalOverflow = document.body.style.overflow;
      const originalHeight = element.style.height;
      
      document.body.style.overflow = 'visible';
      element.style.height = 'auto';

      // Wait for any animations or dynamic content to settle
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: element.scrollWidth,
        height: element.scrollHeight,
        scrollX: 0,
        scrollY: 0
      });

      // Restore original styles
      document.body.style.overflow = originalOverflow;
      element.style.height = originalHeight;

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      const pdf = new jsPDF('p', 'mm', 'a4');
      let position = 0;

      // Add title page
      pdf.setFontSize(24);
      pdf.setTextColor(126, 34, 206); // Purple color
      pdf.text('Chat Rewind 2024', 105, 50, { align: 'center' });
      
      pdf.setFontSize(16);
      pdf.setTextColor(75, 85, 99); // Gray color
      pdf.text('Your WhatsApp Year in Review', 105, 70, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setTextColor(156, 163, 175); // Light gray
      pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 280, { align: 'center' });

      // Add the main content
      pdf.addPage();
      
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if content is longer than one page
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Add footer to each page
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(156, 163, 175);
        if (i > 1) { // Skip footer on title page
          pdf.text(`Page ${i - 1} of ${totalPages - 1}`, 105, 290, { align: 'center' });
        }
      }

      pdf.save(`${filename}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={exportToPDF}
      disabled={isExporting}
      variant="outline"
      size="sm"
      className="bg-white hover:bg-gray-50 border-gray-300 text-gray-700 shadow-sm"
    >
      <Download className="h-4 w-4 mr-2" />
      {isExporting ? 'Generating PDF...' : 'Export PDF'}
    </Button>
  );
}
