import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const fetchImageBuffer = async (url) => {
  if (!url) return null;
  try {
    if (url.startsWith('/uploads/')) {
      const localPath = path.join(process.cwd(), url.replace(/^\//, ''));
      if (fs.existsSync(localPath)) {
        return fs.readFileSync(localPath);
      }
      return null;
    }
    if (url.startsWith('data:image/')) {
      const base64 = url.split(',')[1];
      return Buffer.from(base64, 'base64');
    }
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) return null;
      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    }
  } catch {
    return null;
  }
  return null;
};

export const generatePortfolioPDF = async (portfolio) => {
  const imageBuffer = await fetchImageBuffer(portfolio.personalInformation?.profilePhoto);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 48, left: 50, right: 50 },
      bufferPages: true,
      info: {
        Title: `${portfolio.personalInformation?.fullName || portfolio.title} - Portfolio`,
        Author: portfolio.personalInformation?.fullName || 'Portify User',
        Creator: 'Portify',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const primary = portfolio.themeSettings?.primaryColor || '#5b21b6';
    const textDark = '#111827';
    const textMuted = '#4b5563';
    const borderLight = '#e5e7eb';
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    const ensureSpace = (needed = 80) => {
      if (doc.y + needed > doc.page.height - doc.page.margins.bottom) {
        doc.addPage();
      }
    };

    const drawSectionHeader = (title) => {
      ensureSpace(60);
      doc.moveDown(0.6);
      doc
        .font('Helvetica-Bold')
        .fontSize(13)
        .fillColor(primary)
        .text(title.toUpperCase(), { characterSpacing: 0.8 });
      const lineY = doc.y + 3;
      doc
        .strokeColor(borderLight)
        .lineWidth(1)
        .moveTo(doc.page.margins.left, lineY)
        .lineTo(doc.page.width - doc.page.margins.right, lineY)
        .stroke();
      doc.moveDown(0.6);
    };

    // Header / Hero Banner
    const pInfo = portfolio.personalInformation || {};
    const headerStartY = doc.y;
    let textStartX = doc.page.margins.left;
    let textWidth = pageWidth;

    if (imageBuffer) {
      try {
        doc.save();
        doc.circle(doc.page.margins.left + 32, headerStartY + 32, 32).clip();
        doc.image(imageBuffer, doc.page.margins.left, headerStartY, { width: 64, height: 64, cover: [64, 64] });
        doc.restore();
        textStartX = doc.page.margins.left + 80;
        textWidth = pageWidth - 80;
      } catch {
        // Ignore invalid image format
      }
    }

    doc
      .font('Helvetica-Bold')
      .fontSize(22)
      .fillColor(textDark)
      .text(pInfo.fullName || portfolio.title || 'Portfolio', textStartX, headerStartY, { width: textWidth });

    if (pInfo.designation) {
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor(primary)
        .text(pInfo.designation, textStartX, doc.y + 2, { width: textWidth });
    }

    const contactParts = [
      pInfo.location || portfolio.contactDetails?.location,
      portfolio.contactDetails?.publicEmail || pInfo.email,
      pInfo.phone,
    ].filter(Boolean);

    if (contactParts.length > 0) {
      doc
        .font('Helvetica')
        .fontSize(9.5)
        .fillColor(textMuted)
        .text(contactParts.join('  •  '), textStartX, doc.y + 4, { width: textWidth });
    }

    doc.x = doc.page.margins.left;
    doc.y = Math.max(doc.y + 8, imageBuffer ? headerStartY + 72 : doc.y + 8);

    if (pInfo.shortIntro) {
      doc.font('Helvetica').fontSize(10.5).fillColor(textDark).text(pInfo.shortIntro, { width: pageWidth, lineGap: 3 });
    }

    // About & Career Objective
    if (portfolio.about?.aboutMe || portfolio.about?.careerObjective) {
      drawSectionHeader('About');
      if (portfolio.about.aboutMe) {
        doc.font('Helvetica').fontSize(10).fillColor(textDark).text(portfolio.about.aboutMe, { width: pageWidth, lineGap: 3 });
        doc.moveDown(0.4);
      }
      if (portfolio.about.careerObjective) {
        doc.font('Helvetica-Oblique').fontSize(9.5).fillColor(textMuted).text(`Career Objective: ${portfolio.about.careerObjective}`, { width: pageWidth, lineGap: 2 });
      }
    }

    // Experience
    if (portfolio.experiences?.length > 0) {
      drawSectionHeader('Experience');
      for (const exp of portfolio.experiences) {
        ensureSpace(70);
        doc.font('Helvetica-Bold').fontSize(11).fillColor(textDark).text(exp.jobTitle || 'Role', { continued: Boolean(exp.companyName) });
        if (exp.companyName) {
          doc.font('Helvetica').fillColor(primary).text(`  @ ${exp.companyName}`);
        }
        const dateRange = [exp.startDate, exp.isCurrent ? 'Present' : exp.endDate].filter(Boolean).join(' - ');
        if (dateRange || exp.location) {
          doc.font('Helvetica').fontSize(9).fillColor(textMuted).text([dateRange, exp.location].filter(Boolean).join('  |  '));
        }
        if (exp.responsibilities) {
          doc.moveDown(0.2);
          doc.font('Helvetica').fontSize(9.5).fillColor(textDark).text(exp.responsibilities, { width: pageWidth, lineGap: 2 });
        }
        doc.moveDown(0.5);
      }
    }

    // Projects
    if (portfolio.projects?.length > 0) {
      drawSectionHeader('Projects');
      for (const proj of portfolio.projects) {
        ensureSpace(75);
        doc.font('Helvetica-Bold').fontSize(11).fillColor(textDark).text(proj.name || 'Project', { continued: Boolean(proj.duration) });
        if (proj.duration) {
          doc.font('Helvetica').fontSize(9).fillColor(textMuted).text(`  (${proj.duration})`);
        }
        if (proj.technologies?.length > 0) {
          doc.font('Helvetica-Bold').fontSize(9).fillColor(primary).text(`Tech Stack: ${proj.technologies.join(', ')}`);
        }
        if (proj.description) {
          doc.moveDown(0.15);
          doc.font('Helvetica').fontSize(9.5).fillColor(textDark).text(proj.description, { width: pageWidth, lineGap: 2 });
        }
        const links = [
          proj.liveLink ? `Live: ${proj.liveLink}` : null,
          proj.githubLink ? `GitHub: ${proj.githubLink}` : null,
        ].filter(Boolean);
        if (links.length > 0) {
          doc.font('Helvetica').fontSize(8.5).fillColor(textMuted).text(links.join('   |   '));
        }
        doc.moveDown(0.5);
      }
    }

    // Skills
    if (portfolio.skills?.length > 0) {
      drawSectionHeader('Skills');
      const grouped = portfolio.skills.reduce((acc, s) => {
        const cat = s.category || 'technical';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(s.level ? `${s.name} (${s.level})` : s.name);
        return acc;
      }, {});
      for (const [cat, items] of Object.entries(grouped)) {
        ensureSpace(35);
        const label = cat.charAt(0).toUpperCase() + cat.slice(1);
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(textDark).text(`${label}: `, { continued: true });
        doc.font('Helvetica').fontSize(9.5).fillColor(textMuted).text(items.join(', '), { width: pageWidth });
        doc.moveDown(0.2);
      }
    }

    // Education
    if (portfolio.education?.length > 0) {
      drawSectionHeader('Education');
      for (const edu of portfolio.education) {
        ensureSpace(55);
        doc.font('Helvetica-Bold').fontSize(10.5).fillColor(textDark).text(edu.degree || 'Degree');
        const inst = [edu.institutionName, edu.university].filter(Boolean).join(', ');
        const yrs = [edu.startYear, edu.endYear].filter(Boolean).join(' - ');
        const meta = [inst, yrs, edu.grade ? `Grade: ${edu.grade}` : ''].filter(Boolean).join('  |  ');
        if (meta) {
          doc.font('Helvetica').fontSize(9).fillColor(textMuted).text(meta);
        }
        if (edu.description) {
          doc.font('Helvetica').fontSize(9.5).fillColor(textDark).text(edu.description, { width: pageWidth, lineGap: 2 });
        }
        doc.moveDown(0.4);
      }
    }

    // Certifications & Achievements
    if (portfolio.certifications?.length > 0 || portfolio.achievements?.length > 0) {
      drawSectionHeader('Certifications & Achievements');
      for (const cert of portfolio.certifications || []) {
        ensureSpace(35);
        const line = [cert.name, cert.issuingOrganization, cert.issueDate].filter(Boolean).join(' — ');
        doc.font('Helvetica').fontSize(9.5).fillColor(textDark).text(`• ${line}`);
      }
      for (const ach of portfolio.achievements || []) {
        ensureSpace(25);
        doc.font('Helvetica').fontSize(9.5).fillColor(textDark).text(`• ${ach}`);
      }
    }

    // Social Links
    const socials = portfolio.socialLinks || {};
    const socialEntries = Object.entries(socials).filter(([, val]) => Boolean(val));
    if (socialEntries.length > 0) {
      drawSectionHeader('Links');
      for (const [key, val] of socialEntries) {
        ensureSpace(22);
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        doc.font('Helvetica-Bold').fontSize(9).fillColor(textDark).text(`${label}: `, { continued: true });
        doc.font('Helvetica').fontSize(9).fillColor(primary).text(val, { link: val.startsWith('http') ? val : undefined });
      }
    }

    // Footer with page numbers
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#9ca3af')
        .text(
          `Generated with Portify  •  Page ${i + 1} of ${range.count}`,
          doc.page.margins.left,
          doc.page.height - 30,
          { align: 'center', width: pageWidth }
        );
    }

    doc.end();
  });
};
