import { Role, Competency, CompetencyFramework } from './types';

export const USER_ROLES: Role[] = [
  Role.EMPLOYEE,
  Role.SUPERVISOR,
  Role.MANAGER,
  Role.PROGRAM_MANAGER,
  Role.DIRECTOR,
  Role.HR_ADMIN,
];

export const COMPETENCIES: Competency[] = Object.values(Competency);

export const COMPETENCY_FRAMEWORK_DATA: CompetencyFramework[] = [
    {
        name: Competency.KNOWLEDGE_ROLE,
        definition: "Possesses knowledge specific to technical, professional, or administrative field of work through the application of related procedures and principles, theories, or concepts. Updates job knowledge and effectively utilizes available resources and technology.",
        levels: [
            "Inadequate professional knowledge and understanding of job responsibilities.",
            "Has the standard skill relevant to the job but inconsistent application.",
            "Good knowledge of job responsibilities and procedures, works independently with confidence.",
            "High expertise in his own area and very good knowledge of other relevant areas.",
            "Superior expertise in his area and considerable broad knowledge of other related areas."
        ]
    },
    {
        name: Competency.KNOWLEDGE_COMPANY,
        definition: "Understanding of formal and informal structures, methods, procedures, and policies of the organization. Possession of knowledge of program procedures, methods, and practices and their application to specific situations.",
        levels: [
            "Unaware of the company's corporate culture.",
            "Has basic knowledge of formal and informal systems within the organization.",
            "Operates effectively within formal and informal organizational systems.",
            "Uses formal and informal organizational systems to meet objectives.",
            "Possesses in-depth knowledge of all organizational systems."
        ]
    },
    {
        name: Competency.QUALITY_OF_WORK,
        definition: "Promotes and maintains high standards of quality work. Applies discipline and attention to detail and constantly looks for ways to improve the quality of products or services.",
        levels: [
            "Always commits repeated errors; work results are inaccurate and unacceptable.",
            "Sometimes works without committing mistakes; seldom produces accurate work.",
            "Work normally meets job standards and is accurate and error-free.",
            "Supports and models processes to ensure consistent, high-quality work.",
            "Exceeds commitments, delivering high-quality work early; takes responsibilities seriously."
        ]
    },
    {
        name: Competency.COMMUNICATION,
        definition: "Writes and speaks effectively, using conventions appropriate to the situation; states own opinions clearly and concisely; demonstrates openness and honesty; listens well.",
        levels: [
            "Communicates poorly and tends to confuse matters; does not listen.",
            "Communicates fairly well; receptive to feedback but rarely listens to others' views.",
            "Standard ability to communicate openly and clearly; listens attentively.",
            "Outstanding ability to communicate; very articulate and receptive to feedback.",
            "Superior ability to communicate; highly articulate and consistently receptive to feedback."
        ]
    },
    {
        name: Competency.ATTITUDE,
        definition: "Displays positive behavior, an upbeat manner, and a professional attitude even when faced with challenges and difficulties.",
        levels: [
            "Not punctual, not polite, manages stress ineffectively, unoptimistic.",
            "Tries to be polite, fair ability to manage stress and emotions.",
            "Capable of arriving on time, moderately polite, regularly manages stress.",
            "Frequently punctual and polite, consistently manages stress and emotions.",
            "Very punctual and polite, superior ability to manage stress and emotions."
        ]
    },
    {
        name: Competency.TEAMWORK,
        definition: "Works harmoniously with others to get a job done; responds positively to instructions and procedures; able to work well with staff, co-workers, peers, and managers.",
        levels: [
            "Is disruptive and a source of ill feeling; assumes no personal responsibility.",
            "Fair ability to work cooperatively; assumes little responsibility.",
            "Participates willingly, supports decisions, and does his share of work.",
            "Shows keen interest in working cooperatively; initiates responsibility.",
            "Consistently participates and works with the team; genuinely values others' input."
        ]
    },
    {
        name: Competency.DEPENDABILITY,
        definition: "Meets objectives within established guidelines and deadlines. Can be counted on to perform assignments correctly the first time within acceptable time periods. Is trustworthy, reliable, and demonstrates the utmost integrity.",
        levels: [
            "Is unreliable; accountability is doubtful; always late.",
            "Reliable in most instances, but accountability is sometimes doubtful.",
            "Is reliable and dependable; accepts responsibility for own actions.",
            "Shows a high level of accountability, reliability, and dependability.",
            "Shows a superior level of accountability, reliability, and dependability."
        ]
    },
     {
        name: Competency.ADAPTABILITY,
        definition: "Adjusts to changes in routines, processes & deadlines. Readily adapts to different working conditions & change. Flexible.",
        levels: [
            "Resists change and complains; unable to cope with changing priorities.",
            "Tries to adapt to changes but with some difficulty.",
            "Adapts well to changes in working practices and priorities.",
            "Has the ability to cope with changing priorities and helps others adjust.",
            "Always looking for improved approaches; adapts readily to change and helps others."
        ]
    },
    {
        name: Competency.QUANTITY_OF_WORK,
        definition: "Efficient use of time, ability to meet deadlines, and overall productivity. Accomplishes work based on required level of output and within industry norms.",
        levels: [
            "Doesn't work in an accurate manner; produces little results.",
            "Sometimes pays attention to work accuracy but in an inconsistent manner.",
            "Often tries to show accurate behavior to accomplish a certain number of tasks.",
            "Regularly observes work accuracy and meets deadlines for a considerable amount of work.",
            "Possesses consciousness and consistency in focusing on accuracy; exceeds expected output."
        ]
    },
    {
        name: Competency.RESPONSIBILITY,
        definition: "Accepts responsibility for his work area and resources. Accepts responsibility for his actions and decisions.",
        levels: [
            "Accepts no responsibility for given assignments; provides excuses.",
            "Takes a nominal amount of responsibility; tends to provide excuses.",
            "Able to show more responsibility and willingness to take ownership.",
            "Consistently shows personal accountability and responsibility.",
            "Genuinely shows personal accountability and responsibility; goes out of the way."
        ]
    },
    {
        name: Competency.SAFETY_PRACTICES,
        definition: "Identifying hazardous or potentially hazardous situations and taking appropriate action to maintain a safe environment for self and others. The ability to demonstrate an understanding of applicable policies and procedures.",
        levels: [
            "Lack of understanding and application of safety regulations.",
            "Shows understanding in some instances on health and safety regulations.",
            "Is able to promote a safety-conscious working environment.",
            "Recognizes unsafe and potentially hazardous elements and acts to correct.",
            "Implements safety standards and programs on an organization-wide basis."
        ]
    },
    {
        name: Competency.PROBLEM_SOLVING,
        definition: "Finding new or better ways to accomplish goals, reduce costs, save time, and improve quality.",
        levels: [
            "Does not attempt to gather information; fails to show open-mindedness.",
            "Inconsistently uses common sense; rarely identifies component parts of problems.",
            "Able to build an informational environment; regularly identifies parts of problems.",
            "Is quick to build a rich informational environment; very creative in recognizing problems.",
            "Easily builds a rich informational environment; highly accurate in problem recognition."
        ]
    },
    {
        name: Competency.INITIATIVE,
        definition: "Takes action and responsibility to complete what is necessary in the absence of being given specific direction. Takes necessary actions to accomplish work needed without prompting.",
        levels: [
            "Does not recognize or act upon opportunities; panics easily.",
            "Able to recognize situations but does not anticipate or plan much ahead.",
            "Able to recognize situations and act on them; good at planning.",
            "Recognizes situations and acts on them in a timely manner; plans ahead very well.",
            "Recognizes situations not obvious to others; seizes opportunities."
        ]
    },
    {
        name: Competency.ATTENDANCE,
        definition: "As measured by punctuality; sick leave; absence; lost time; & leave without pay.",
        levels: [
            "Frequently late or absent without prior notice.",
            "Attendance is fairly good although much is left to be desired.",
            "Attendance is good. Seldom late without permission.",
            "Attendance record shows negligible absences. Punctual.",
            "Excellent attendance record. Very punctual."
        ]
    }
];

export const INITIAL_SCORE = 3.0;
export const MAX_SCORE = 5.0;
export const MIN_SCORE = 1.0;
export const WORKING_DAYS = 260;
