import OpenAI from 'openai';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const SYSTEM_GUARDRAIL =
  'You are an expert career and portfolio copywriter for Portify. ' +
  'STRICT RULE: Never invent, fabricate, or assume degrees, companies, job titles, years of experience, certifications, or achievements that were not explicitly provided by the user. ' +
  'Work strictly with the user-provided facts, refining clarity, tone, and impact.';

const runCompletion = async (prompt, fallbackFn) => {
  const client = getClient();
  if (!client) {
    return { text: fallbackFn(), source: 'fallback' };
  }

  try {
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_GUARDRAIL },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
      max_tokens: 450,
    });

    const content = response.choices?.[0]?.message?.content?.trim();
    if (!content) return { text: fallbackFn(), source: 'fallback' };
    return { text: content, source: 'openai' };
  } catch (err) {
    console.warn('OpenAI API error, using fallback:', err.message);
    return { text: fallbackFn(), source: 'fallback' };
  }
};

export const generateAboutMe = async (req, res, next) => {
  try {
    const { fullName, designation, location, totalExperience, skills = [], careerObjective, notes } = req.body;
    const skillNames = skills.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);

    const prompt = `Write a polished, authentic 2-paragraph "About Me" section in first person using ONLY these facts:
Name: ${fullName || 'Not provided'}
Role/Designation: ${designation || 'Not provided'}
Location: ${location || 'Not provided'}
Experience: ${totalExperience || 'Not provided'}
Key Skills: ${skillNames.join(', ') || 'Not provided'}
Career Objective: ${careerObjective || 'Not provided'}
Additional Notes: ${notes || 'None'}`;

    const fallback = () => {
      const namePart = fullName ? `I'm ${fullName}` : 'I am';
      const rolePart = designation ? `, a ${designation}` : '';
      const locPart = location ? ` based in ${location}` : '';
      const expPart = totalExperience ? ` with ${totalExperience} of experience` : '';
      const skillsPart =
        skillNames.length > 0 ? ` My core strengths include ${skillNames.slice(0, 6).join(', ')}.` : '';
      const objPart = careerObjective ? ` ${careerObjective}` : '';
      return `${namePart}${rolePart}${locPart}${expPart}.${skillsPart}${objPart}`.trim();
    };

    const result = await runCompletion(prompt, fallback);
    res.json({ success: true, generatedText: result.text, source: result.source });
  } catch (error) {
    next(error);
  }
};

export const generateProjectDescription = async (req, res, next) => {
  try {
    const { name, technologies = [], notes, duration } = req.body;
    const techList = Array.isArray(technologies) ? technologies.join(', ') : technologies;

    const prompt = `Rewrite these project notes into a clear, impactful 3-4 sentence portfolio project description using ONLY the provided facts:
Project Name: ${name || 'Untitled Project'}
Technologies: ${techList || 'Not specified'}
Duration: ${duration || 'Not specified'}
Notes: ${notes || 'Not provided'}`;

    const fallback = () => {
      const techText = techList ? ` Built using ${techList}.` : '';
      const durText = duration ? ` (${duration})` : '';
      const baseNotes = notes ? ` ${notes.trim()}` : '';
      return `${name || 'This project'}${durText} is designed to deliver a reliable, user-focused solution.${baseNotes}${techText}`.trim();
    };

    const result = await runCompletion(prompt, fallback);
    res.json({ success: true, generatedText: result.text, source: result.source });
  } catch (error) {
    next(error);
  }
};

export const generateSummary = async (req, res, next) => {
  try {
    const { fullName, designation, totalExperience, currentCompany, skills = [] } = req.body;
    const skillNames = skills.map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);

    const prompt = `Write a concise 2-sentence professional resume summary using ONLY these facts:
Name: ${fullName || 'Not provided'}
Designation: ${designation || 'Not provided'}
Experience: ${totalExperience || 'Not provided'}
Current Company: ${currentCompany || 'Not provided'}
Skills: ${skillNames.join(', ') || 'Not provided'}`;

    const fallback = () => {
      const role = designation || 'Professional';
      const exp = totalExperience ? ` with ${totalExperience} of experience` : '';
      const comp = currentCompany ? ` currently contributing at ${currentCompany}` : '';
      const sk = skillNames.length > 0 ? `, specializing in ${skillNames.slice(0, 5).join(', ')}` : '';
      return `${role}${exp}${comp}${sk}. Focused on delivering high-quality, measurable outcomes.`;
    };

    const result = await runCompletion(prompt, fallback);
    res.json({ success: true, generatedText: result.text, source: result.source });
  } catch (error) {
    next(error);
  }
};

export const suggestSkills = async (req, res, next) => {
  try {
    const { designation = '', existingSkills = [] } = req.body;
    const lowerExisting = new Set(existingSkills.map((s) => String(s).toLowerCase()));

    const client = getClient();
    if (client) {
      try {
        const response = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Return a JSON array of 6-8 relevant skill strings for the given role. Return ONLY valid JSON.' },
            { role: 'user', content: `Role: ${designation || 'Software Professional'}. Existing skills: ${existingSkills.join(', ')}` },
          ],
          temperature: 0.4,
          max_tokens: 200,
        });
        const raw = response.choices?.[0]?.message?.content?.trim() || '[]';
        const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
        if (Array.isArray(parsed)) {
          return res.json({
            success: true,
            suggestions: parsed.filter((s) => !lowerExisting.has(String(s).toLowerCase())),
            source: 'openai',
          });
        }
      } catch {
        // Fall through to deterministic suggestions
      }
    }

    const d = designation.toLowerCase();
    let pool = ['Communication', 'Problem Solving', 'Git', 'REST APIs', 'Project Management', 'Technical Documentation'];
    if (d.includes('front') || d.includes('react') || d.includes('ui')) {
      pool = ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Accessibility (a11y)', 'Figma', 'Performance Optimization'];
    } else if (d.includes('back') || d.includes('node') || d.includes('api')) {
      pool = ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Docker', 'Redis', 'System Design', 'JWT Auth'];
    } else if (d.includes('full') || d.includes('software') || d.includes('dev')) {
      pool = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'MongoDB', 'Docker', 'CI/CD', 'Testing'];
    } else if (d.includes('design') || d.includes('ux')) {
      pool = ['Figma', 'Design Systems', 'Prototyping', 'User Research', 'Wireframing', 'Typography', 'Adobe Creative Suite'];
    } else if (d.includes('data') || d.includes('ml') || d.includes('ai')) {
      pool = ['Python', 'SQL', 'Pandas', 'Scikit-learn', 'Data Visualization', 'TensorFlow', 'Statistical Analysis'];
    }

    const filtered = pool.filter((s) => !lowerExisting.has(s.toLowerCase()));
    res.json({ success: true, suggestions: filtered, source: 'fallback' });
  } catch (error) {
    next(error);
  }
};

export const improveGrammar = async (req, res, next) => {
  try {
    const { text = '' } = req.body;
    if (!text.trim()) {
      return res.status(400).json({ success: false, message: 'Text is required.' });
    }

    const prompt = `Improve the grammar, clarity, and professional tone of the following text without changing any facts or adding new claims:\n\n${text}`;
    const fallback = () => {
      const cleaned = text.trim().replace(/\s+/g, ' ');
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1) + (/[.!?]$/.test(cleaned) ? '' : '.');
    };

    const result = await runCompletion(prompt, fallback);
    res.json({ success: true, generatedText: result.text, source: result.source });
  } catch (error) {
    next(error);
  }
};

export const reviewPortfolio = async (req, res, next) => {
  try {
    const portfolio = req.body.portfolio || {};
    const checks = [];
    let score = 0;

    if (portfolio.personalInformation?.fullName && portfolio.personalInformation?.designation) {
      score += 15;
    } else {
      checks.push('Add your full name and professional designation in Personal Information.');
    }

    if (portfolio.personalInformation?.profilePhoto) {
      score += 10;
    } else {
      checks.push('Upload a professional profile photo to build immediate trust with recruiters.');
    }

    if (portfolio.about?.aboutMe && portfolio.about.aboutMe.length >= 80) {
      score += 15;
    } else {
      checks.push('Expand your "About Me" section to at least 2-3 sentences highlighting your focus.');
    }

    if (portfolio.skills?.length >= 4) {
      score += 15;
    } else {
      checks.push('Add at least 4-6 relevant skills so visitors can quickly scan your capabilities.');
    }

    if (portfolio.projects?.length >= 2) {
      score += 20;
    } else {
      checks.push('Showcase at least 2 projects with descriptions, technologies used, and live/GitHub links.');
    }

    if (portfolio.experiences?.length >= 1 || portfolio.education?.length >= 1) {
      score += 15;
    } else {
      checks.push('Add your work experience or education history.');
    }

    const hasSocial = Object.values(portfolio.socialLinks || {}).some(Boolean);
    if (hasSocial) {
      score += 10;
    } else {
      checks.push('Include at least one social or professional link (e.g., LinkedIn or GitHub).');
    }

    res.json({
      success: true,
      review: {
        completenessScore: score,
        status: score >= 85 ? 'Recruiter Ready' : score >= 60 ? 'Good Progress' : 'Needs Details',
        suggestions: checks.length > 0 ? checks : ['Your portfolio looks complete, well-structured, and ready to publish!'],
      },
    });
  } catch (error) {
    next(error);
  }
};
