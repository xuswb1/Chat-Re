import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface PDFExportProps {
  elementId: string;
  analysis?: any;
  filename?: string;
  isCompact?: boolean;
}

export function PDFExport({ elementId, analysis, filename, isCompact = false }: PDFExportProps) {
  const [isExporting, setIsExporting] = React.useState(false);

  const generateCompactPDFLayout = (analysis: any) => {
    const topParticipant = Object.entries(analysis.messageStats || {})
      .sort(([,a], [,b]) => (b as number) - (a as number))[0];
    
    const participantsList = analysis.participants?.join('-') || 'Chat';
    const currentDate = new Date();
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    
    return {
      participantsList,
      dateStr,
      title: `Chat Analysis: ${participantsList}`,
      stats: {
        totalMessages: analysis.totalMessages?.toLocaleString() || '0',
        participants: analysis.participants?.length || 0,
        topChatter: topParticipant?.[0] || 'Unknown',
        topChatterPercentage: topParticipant ? Math.round((topParticipant[1] as number / analysis.totalMessages) * 100) : 0,
        topEmoji: analysis.insights?.topEmojis?.[0] || { emoji: '😊', count: 0 },
        topWord: analysis.insights?.topWords?.[0] || { word: 'chat', count: 0 }
      },
      highlights: [
        analysis.insights?.analysis?.standoutMoments?.[0] || 'Great conversation dynamics!',
        analysis.insights?.analysis?.standoutMoments?.[1] || 'Interesting communication patterns discovered.',
        analysis.insights?.analysis?.standoutMoments?.[2] || 'Unique personality traits revealed through messaging.'
      ].slice(0, 3),
      roles: analysis.insights?.roles || {},
      isMultiFile: analysis.insights?.isMultiFile || false,
      fileCount: analysis.insights?.fileCount || 1
    };
  };

  const createPDFContent = (data: any) => {
    // Create a temporary container for PDF content
    const container = document.createElement('div');
    container.style.width = '1200px';
    container.style.height = '800px';
    container.style.padding = '30px';
    container.style.backgroundColor = '#ffffff';
    container.style.fontFamily = 'Arial, sans-serif';
    container.style.color = '#1f2937';
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0';

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; height: 100%; gap: 20px;">
        <!-- Header -->
        <div style="text-align: center; border-bottom: 3px solid #7c3aed; padding-bottom: 15px;">
          <h1 style="font-size: 28px; font-weight: bold; margin: 0; background: linear-gradient(135deg, #7c3aed, #0891b2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; display: inline-block;">
            📱 Chat Rewind 2024
          </h1>
          <p style="font-size: 16px; margin: 8px 0 0 0; color: #6b7280;">
            ${data.title} • Generated ${new Date().toLocaleDateString()}
          </p>
        </div>

        <!-- Main Content -->
        <div style="display: flex; gap: 30px; flex: 1;">
          <!-- Left Column: Stats & Highlights -->
          <div style="flex: 1; display: flex; flex-direction: column; gap: 20px;">
            <!-- Key Stats -->
            <div style="background: linear-gradient(135deg, #f3f4f6, #e5e7eb); border-radius: 12px; padding: 20px;">
              <h2 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0; color: #1f2937; display: flex; align-items: center; gap: 8px;">
                📊 Chat Highlights
              </h2>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div style="text-align: center; background: white; padding: 12px; border-radius: 8px; border: 2px solid #7c3aed;">
                  <div style="font-size: 24px; font-weight: bold; color: #7c3aed; margin-bottom: 4px;">${data.stats.totalMessages}</div>
                  <div style="font-size: 12px; color: #6b7280;">Messages ${data.isMultiFile ? `(${data.fileCount} files)` : ''}</div>
                </div>
                <div style="text-align: center; background: white; padding: 12px; border-radius: 8px; border: 2px solid #0891b2;">
                  <div style="font-size: 24px; font-weight: bold; color: #0891b2; margin-bottom: 4px;">${data.stats.participants}</div>
                  <div style="font-size: 12px; color: #6b7280;">People</div>
                </div>
                <div style="text-align: center; background: white; padding: 12px; border-radius: 8px; border: 2px solid #f59e0b;">
                  <div style="font-size: 20px; margin-bottom: 4px;">${data.stats.topEmoji.emoji}</div>
                  <div style="font-size: 10px; color: #6b7280;">${data.stats.topEmoji.count}x</div>
                </div>
                <div style="text-align: center; background: white; padding: 12px; border-radius: 8px; border: 2px solid #ef4444;">
                  <div style="font-size: 14px; font-weight: bold; color: #ef4444; margin-bottom: 4px; text-transform: uppercase;">${data.stats.topWord.word}</div>
                  <div style="font-size: 10px; color: #6b7280;">${data.stats.topWord.count}x</div>
                </div>
              </div>
            </div>

            <!-- Top Chatter -->
            <div style="background: linear-gradient(135deg, #fef3c7, #fed7aa); border-radius: 12px; padding: 20px; border: 2px solid #f59e0b;">
              <h2 style="font-size: 16px; font-weight: bold; margin: 0 0 10px 0; color: #92400e; display: flex; align-items: center; gap: 8px;">
                👑 Chat Champion
              </h2>
              <div style="text-align: center;">
                <div style="font-size: 20px; font-weight: bold; color: #92400e; margin-bottom: 4px;">
                  ${data.stats.topChatter}
                </div>
                <div style="font-size: 14px; color: #b45309; font-weight: 600;">
                  ${data.stats.topChatterPercentage}% of all messages
                </div>
                <div style="font-size: 11px; color: #a16207; margin-top: 4px;">
                  ${data.roles[data.stats.topChatter] || 'Squad Leader ✨'}
                </div>
              </div>
            </div>

            <!-- Standout Moments -->
            <div style="background: linear-gradient(135deg, #ede9fe, #ddd6fe); border-radius: 12px; padding: 20px; flex: 1;">
              <h2 style="font-size: 16px; font-weight: bold; margin: 0 0 12px 0; color: #6b21a8; display: flex; align-items: center; gap: 8px;">
                ✨ Best Moments
              </h2>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${data.highlights.map((highlight: string, index: number) => `
                  <div style="background: white; padding: 10px; border-radius: 6px; border-left: 3px solid #7c3aed;">
                    <div style="font-size: 11px; color: #6b7280; margin-bottom: 2px;">Highlight ${index + 1}</div>
                    <div style="font-size: 12px; color: #374151; line-height: 1.4; font-weight: 500;">
                      ${highlight.length > 120 ? highlight.substring(0, 120) + '...' : highlight}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Right Column: Participant Roles -->
          <div style="flex: 1; display: flex; flex-direction: column; gap: 20px;">
            <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border-radius: 12px; padding: 20px; flex: 1;">
              <h2 style="font-size: 18px; font-weight: bold; margin: 0 0 15px 0; color: #0c4a6e; display: flex; align-items: center; gap: 8px;">
                🎭 Squad Roles
              </h2>
              <div style="display: flex; flex-direction: column; gap: 10px; max-height: 400px; overflow: hidden;">
                ${Object.entries(data.roles).slice(0, 6).map(([participant, role], index) => {
                  const messageCount = data.stats.totalMessages ? 
                    Math.round((analysis?.messageStats?.[participant] || 0) / analysis?.totalMessages * 100) : 0;
                  
                  const colors = [
                    { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
                    { bg: '#ede9fe', border: '#7c3aed', text: '#6b21a8' },
                    { bg: '#dcfce7', border: '#16a34a', text: '#166534' },
                    { bg: '#fee2e2', border: '#ef4444', text: '#dc2626' },
                    { bg: '#e0f2fe', border: '#0891b2', text: '#0c4a6e' },
                    { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' }
                  ];
                  const color = colors[index % colors.length];
                  
                  return `
                    <div style="background: ${color.bg}; padding: 12px; border-radius: 8px; border: 1px solid ${color.border};">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <div style="font-size: 14px; font-weight: bold; color: ${color.text};">
                          ${participant}
                        </div>
                        <div style="font-size: 11px; color: ${color.text}; font-weight: 600;">
                          ${messageCount}%
                        </div>
                      </div>
                      <div style="font-size: 11px; color: ${color.text}; font-weight: 500;">
                        ${role}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Footer -->
            <div style="background: linear-gradient(135deg, #f9fafb, #f3f4f6); border-radius: 8px; padding: 15px; text-align: center; border: 1px solid #d1d5db;">
              <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">
                🎉 Your ${data.isMultiFile ? 'Combined ' : ''}Chat Analysis is Complete!
              </div>
              <div style="font-size: 10px; color: #9ca3af;">
                Generated by Chat Rewind • ${new Date().toLocaleDateString()} • chatrewind.com
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(container);
    return container;
  };

  const exportToPDF = async () => {
    setIsExporting(true);
    
    try {
      let pdfData;
      
      if (analysis && isCompact) {
        // Generate custom compact layout for PDF
        pdfData = generateCompactPDFLayout(analysis);
        const pdfContainer = createPDFContent(pdfData);
        
        try {
          // Wait for fonts and styles to load
          await new Promise(resolve => setTimeout(resolve, 1000));

          const canvas = await html2canvas(pdfContainer, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            width: 1200,
            height: 800,
            scrollX: 0,
            scrollY: 0
          });

          // Clean up
          document.body.removeChild(pdfContainer);

          // Create landscape PDF (A4 landscape: 297mm x 210mm)
          const pdf = new jsPDF('l', 'mm', 'a4');
          
          const pdfWidth = 297;
          const pdfHeight = 210;
          const imgWidth = pdfWidth - 20; // 10mm margin on each side
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          
          // Center the image vertically
          const yPosition = Math.max(0, (pdfHeight - imgHeight) / 2);
          
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, yPosition, imgWidth, imgHeight);
          
          // Generate filename with participants and date
          const finalFilename = `Chat-Analysis_${pdfData.participantsList}_${pdfData.dateStr}.pdf`;
          pdf.save(finalFilename);

        } catch (error) {
          console.error('Error in PDF generation:', error);
          throw error;
        }
      } else {
        // Fallback to original element capture method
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
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          width: Math.min(element.scrollWidth, 1200),
          height: Math.min(element.scrollHeight, 800),
          scrollX: 0,
          scrollY: 0
        });

        // Restore original styles
        document.body.style.overflow = originalOverflow;
        element.style.height = originalHeight;

        // Create landscape PDF
        const pdf = new jsPDF('l', 'mm', 'a4');
        
        const pdfWidth = 297;
        const pdfHeight = 210;
        const imgWidth = pdfWidth - 20;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        const yPosition = Math.max(0, (pdfHeight - imgHeight) / 2);
        
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, yPosition, imgWidth, Math.min(imgHeight, pdfHeight - 20));
        
        const fallbackFilename = filename || 'chat-analysis';
        pdf.save(`${fallbackFilename}.pdf`);
      }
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
