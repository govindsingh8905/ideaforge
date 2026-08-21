import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ValidationReport } from '../types';

export async function exportReportToPDF(reportElementId: string, filename: string = 'Startup-Validation-Report.pdf'): Promise<boolean> {
  const element = document.getElementById(reportElementId);
  if (!element) {
    console.error(`Element with id ${reportElementId} not found`);
    window.print();
    return false;
  }

  try {
    // Show a quick visual indication or generate PDF directly
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#090D16',
      windowWidth: element.scrollWidth,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
    return true;
  } catch (error) {
    console.warn('html2canvas/jsPDF export error, falling back to window.print():', error);
    window.print();
    return false;
  }
}

export function exportReportAsJSON(report: ValidationReport) {
  const jsonStr = JSON.stringify(report, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.startupName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-validation-report.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportReportAsMarkdown(report: ValidationReport): string {
  return `# Startup Validation Report: ${report.startupName}
*${report.tagline}*
**Industry:** ${report.industry} | **Overall Viability Score:** ${report.viability?.overallScore}/100 (${report.viability?.verdict})

---

## 1. Startup Idea Summary
- **Original Idea:** ${report.originalIdea}
- **Overview:** ${report.summary?.overview}
- **Core Problem:** ${report.summary?.coreProblem}
- **Target Solution:** ${report.summary?.targetSolution}

## 2. Problem Score
- **Score:** ${report.problemAnalysis?.score}/10 (${report.problemAnalysis?.severity} Severity)
- **Why it matters:** ${report.problemAnalysis?.importanceReasoning}

## 3. Target Audience & Personas
- **Primary Audience:** ${report.targetAudience?.primaryAudience}
- **Secondary Audience:** ${report.targetAudience?.secondaryAudience}

${report.targetAudience?.personas?.map(p => `### Persona: ${p.name} (${p.role})
- **Demographics:** ${p.demographics}
- **Pain Points:** ${p.painPoints.join(', ')}
- **Willingness to Pay:** ${p.willingnessToPay}
- *" ${p.quote} "*`).join('\n\n')}

## 4. Market Potential
- **Category:** ${report.marketPotential?.category}
- **TAM:** ${report.marketPotential?.tam} | **SAM:** ${report.marketPotential?.sam} | **SOM:** ${report.marketPotential?.som}
- **Projected CAGR:** ${report.marketPotential?.cagr}
- **Analysis:** ${report.marketPotential?.reasoning}

## 5. Competitor Matrix
${report.competitorAnalysis?.competitors?.map(c => `- **${c.name}** (${c.type}): Strengths: [${c.strengths.join(', ')}] | Weaknesses: [${c.weaknesses.join(', ')}] | Our Angle: ${c.ourOpportunity}`).join('\n')}

## 6. Unique Value Proposition
- **UVP:** ${report.uvp?.oneLineUVP}
- **Differentiation Angle:** ${report.uvp?.differentiationAngle}
- **Defensibility Moat:** ${report.uvp?.defensibilityMoat}

## 7. Monetization Strategy
- **Recommended Model:** ${report.monetization?.recommendedModel}
- **Justification:** ${report.monetization?.recommendedModelReasoning}

## 8. Viability Breakdown
- **Problem Strength:** ${report.viability?.breakdown?.problemStrength}/100
- **Market Opportunity:** ${report.viability?.breakdown?.marketOpportunity}/100
- **Competition Landscape:** ${report.viability?.breakdown?.competitionLandscape}/100
- **Scalability:** ${report.viability?.breakdown?.scalability}/100
- **Monetization Potential:** ${report.viability?.breakdown?.monetizationPotential}/100
- **Execution Ease:** ${report.viability?.breakdown?.executionEase}/100

## 9. Major Risks & Mitigation
${report.risks?.map(r => `- **[${r.severity}] ${r.category} Risk:** ${r.description} -> *Mitigation: ${r.mitigationStrategy}*`).join('\n')}

## 10. MVP Roadmap
- **${report.roadmap?.phase1?.title} (${report.roadmap?.phase1?.duration}):** ${report.roadmap?.phase1?.focus} (Metric: ${report.roadmap?.phase1?.successMetric})
- **${report.roadmap?.phase2?.title} (${report.roadmap?.phase2?.duration}):** ${report.roadmap?.phase2?.focus} (Metric: ${report.roadmap?.phase2?.successMetric})
- **${report.roadmap?.phase3?.title} (${report.roadmap?.phase3?.duration}):** ${report.roadmap?.phase3?.focus} (Metric: ${report.roadmap?.phase3?.successMetric})
- **${report.roadmap?.phase4?.title} (${report.roadmap?.phase4?.duration}):** ${report.roadmap?.phase4?.focus} (Metric: ${report.roadmap?.phase4?.successMetric})

## 11. AI Recommendations
- **Quick Wins:** ${report.recommendations?.quickWins?.join('; ')}
- **GTM Channels:** ${report.recommendations?.goToManyChannels?.join('; ')}
- **Key Week 1 Assumptions:** ${report.recommendations?.keyRisksToValidateFirst?.join('; ')}
`;
}
