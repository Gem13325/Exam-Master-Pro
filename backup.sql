--
-- PostgreSQL database dump
--

\restrict nAZLmDuPuQeSd1sHSMrhVfZnSbUhXS32FJ5bzj7QUJ2OsTOmFQ3c1N2Et9JWDZC

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assignments (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.assignments OWNER TO postgres;

--
-- Name: assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assignments_id_seq OWNER TO postgres;

--
-- Name: assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assignments_id_seq OWNED BY public.assignments.id;


--
-- Name: attempts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attempts (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    status text DEFAULT 'in_progress'::text NOT NULL,
    score numeric,
    answers jsonb DEFAULT '{}'::jsonb,
    started_at timestamp without time zone DEFAULT now() NOT NULL,
    submitted_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.attempts OWNER TO postgres;

--
-- Name: attempts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attempts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attempts_id_seq OWNER TO postgres;

--
-- Name: attempts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attempts_id_seq OWNED BY public.attempts.id;


--
-- Name: attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    status text DEFAULT 'present'::text NOT NULL,
    marked_by integer,
    marked_at timestamp without time zone DEFAULT now() NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.attendance OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendance_id_seq OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_id_seq OWNED BY public.attendance.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    user_id integer NOT NULL,
    action text NOT NULL,
    entity_type text,
    entity_id integer,
    details text,
    ip_address text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: classes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.classes (
    id integer NOT NULL,
    name text NOT NULL,
    name_tamil text,
    section text,
    academic_year text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.classes OWNER TO postgres;

--
-- Name: classes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.classes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.classes_id_seq OWNER TO postgres;

--
-- Name: classes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.classes_id_seq OWNED BY public.classes.id;


--
-- Name: exam_questions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.exam_questions (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    question_id integer NOT NULL,
    order_index integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.exam_questions OWNER TO postgres;

--
-- Name: exam_questions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.exam_questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.exam_questions_id_seq OWNER TO postgres;

--
-- Name: exam_questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.exam_questions_id_seq OWNED BY public.exam_questions.id;


--
-- Name: exams; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.exams (
    id integer NOT NULL,
    title text NOT NULL,
    title_tamil text,
    description text,
    subject_id integer,
    class_id integer,
    total_marks numeric DEFAULT '100'::numeric NOT NULL,
    passing_marks numeric DEFAULT '35'::numeric NOT NULL,
    duration_minutes integer DEFAULT 60 NOT NULL,
    scheduled_at timestamp without time zone,
    ends_at timestamp without time zone,
    status text DEFAULT 'draft'::text NOT NULL,
    created_by integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.exams OWNER TO postgres;

--
-- Name: exams_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.exams_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.exams_id_seq OWNER TO postgres;

--
-- Name: exams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.exams_id_seq OWNED BY public.exams.id;


--
-- Name: grades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.grades (
    id integer NOT NULL,
    attempt_id integer NOT NULL,
    question_id integer NOT NULL,
    marks_awarded numeric DEFAULT '0'::numeric NOT NULL,
    feedback text,
    graded_by integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.grades OWNER TO postgres;

--
-- Name: grades_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.grades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.grades_id_seq OWNER TO postgres;

--
-- Name: grades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.grades_id_seq OWNED BY public.grades.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'system'::text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: questions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questions (
    id integer NOT NULL,
    text text NOT NULL,
    text_tamil text,
    type text DEFAULT 'mcq'::text NOT NULL,
    difficulty text DEFAULT 'medium'::text NOT NULL,
    marks numeric DEFAULT '1'::numeric NOT NULL,
    subject_id integer,
    options jsonb,
    correct_answer text,
    explanation text,
    created_by integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.questions OWNER TO postgres;

--
-- Name: questions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.questions_id_seq OWNER TO postgres;

--
-- Name: questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.questions_id_seq OWNED BY public.questions.id;


--
-- Name: results; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.results (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    attempt_id integer,
    score numeric DEFAULT '0'::numeric NOT NULL,
    total_marks numeric DEFAULT '100'::numeric NOT NULL,
    percentage numeric DEFAULT '0'::numeric NOT NULL,
    grade text,
    rank integer,
    is_passed boolean DEFAULT false NOT NULL,
    published_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.results OWNER TO postgres;

--
-- Name: results_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.results_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.results_id_seq OWNER TO postgres;

--
-- Name: results_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.results_id_seq OWNED BY public.results.id;


--
-- Name: subjects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subjects (
    id integer NOT NULL,
    name text NOT NULL,
    name_tamil text,
    class_id integer,
    code text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.subjects OWNER TO postgres;

--
-- Name: subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.subjects_id_seq OWNER TO postgres;

--
-- Name: subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.subjects_id_seq OWNED BY public.subjects.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password_hash text NOT NULL,
    name text NOT NULL,
    name_tamil text,
    email text,
    phone text,
    role text DEFAULT 'student'::text NOT NULL,
    class_id integer,
    roll_number text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments ALTER COLUMN id SET DEFAULT nextval('public.assignments_id_seq'::regclass);


--
-- Name: attempts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attempts ALTER COLUMN id SET DEFAULT nextval('public.attempts_id_seq'::regclass);


--
-- Name: attendance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance ALTER COLUMN id SET DEFAULT nextval('public.attendance_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: classes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.classes ALTER COLUMN id SET DEFAULT nextval('public.classes_id_seq'::regclass);


--
-- Name: exam_questions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exam_questions ALTER COLUMN id SET DEFAULT nextval('public.exam_questions_id_seq'::regclass);


--
-- Name: exams id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exams ALTER COLUMN id SET DEFAULT nextval('public.exams_id_seq'::regclass);


--
-- Name: grades id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades ALTER COLUMN id SET DEFAULT nextval('public.grades_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: questions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questions ALTER COLUMN id SET DEFAULT nextval('public.questions_id_seq'::regclass);


--
-- Name: results id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.results ALTER COLUMN id SET DEFAULT nextval('public.results_id_seq'::regclass);


--
-- Name: subjects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subjects ALTER COLUMN id SET DEFAULT nextval('public.subjects_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assignments (id, exam_id, student_id, created_at) FROM stdin;
1	1	4	2026-06-01 16:33:29.526805
2	1	5	2026-06-01 16:33:29.526805
3	1	6	2026-06-01 16:33:29.526805
4	2	4	2026-06-01 16:33:29.526805
5	2	5	2026-06-01 16:33:29.526805
6	2	6	2026-06-01 16:33:29.526805
7	4	7	2026-06-01 16:33:29.526805
8	4	8	2026-06-01 16:33:29.526805
\.


--
-- Data for Name: attempts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attempts (id, exam_id, student_id, status, score, answers, started_at, submitted_at, created_at) FROM stdin;
1	1	4	submitted	82	{"1": "a", "2": "a", "3": "a", "4": "false", "6": "a", "7": "12", "8": "a"}	2026-05-29 16:33:34.943817	2026-05-29 17:28:34.943817	2026-06-01 16:33:34.943817
2	1	5	submitted	68	{"1": "a", "2": "a", "3": "b", "4": "false", "6": "b", "7": "12", "8": "a"}	2026-05-29 16:33:34.943817	2026-05-29 17:23:34.943817	2026-06-01 16:33:34.943817
3	1	6	submitted	56	{"1": "a", "2": "b", "3": "b", "4": "true", "6": "c", "7": "10", "8": "b"}	2026-05-29 16:33:34.943817	2026-05-29 17:31:34.943817	2026-06-01 16:33:34.943817
\.


--
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance (id, exam_id, student_id, status, marked_by, marked_at, created_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, user_id, action, entity_type, entity_id, details, ip_address, created_at) FROM stdin;
1	1	CREATE	exam	1	Created Mathematics Unit Test 1	\N	2026-06-01 16:34:23.731998
2	1	PUBLISH	exam	1	Published Mathematics Unit Test 1	\N	2026-06-01 16:34:23.731998
3	2	CREATE	question	1	Added MCQ question to question bank	\N	2026-06-01 16:34:23.731998
4	1	PUBLISH_RESULTS	exam	1	Published results for Mathematics Unit Test 1	\N	2026-06-01 16:34:23.731998
5	1	CREATE	user	4	Created student Arjun Murugan	\N	2026-06-01 16:34:23.731998
6	1	CREATE	class	1	Created Class 10 Section A	\N	2026-06-01 16:34:23.731998
\.


--
-- Data for Name: classes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.classes (id, name, name_tamil, section, academic_year, created_at, updated_at) FROM stdin;
1	Class 10	வகுப்பு 10	A	2024-25	2026-06-01 16:31:21.656959	2026-06-01 16:31:21.656959
2	Class 11	வகுப்பு 11	B	2024-25	2026-06-01 16:31:21.656959	2026-06-01 16:31:21.656959
3	Class 12	வகுப்பு 12	A	2024-25	2026-06-01 16:31:21.656959	2026-06-01 16:31:21.656959
4	Class 12 Section A	தரம் 12 பிரவு A	\N	\N	2026-06-01 19:57:53.982511	2026-06-01 19:57:53.982511
\.


--
-- Data for Name: exam_questions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.exam_questions (id, exam_id, question_id, order_index, created_at) FROM stdin;
1	1	1	0	2026-06-01 16:33:24.579124
2	1	2	1	2026-06-01 16:33:24.579124
3	1	3	2	2026-06-01 16:33:24.579124
4	1	4	3	2026-06-01 16:33:24.579124
5	1	5	4	2026-06-01 16:33:24.579124
6	1	6	5	2026-06-01 16:33:24.579124
7	1	7	6	2026-06-01 16:33:24.579124
8	1	8	7	2026-06-01 16:33:24.579124
\.


--
-- Data for Name: exams; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.exams (id, title, title_tamil, description, subject_id, class_id, total_marks, passing_marks, duration_minutes, scheduled_at, ends_at, status, created_by, created_at, updated_at) FROM stdin;
1	Mathematics Unit Test 1	கணிதம் அலகு தேர்வு 1	Chapter 1-3 coverage	1	1	100	35	60	2026-05-29 16:32:12.395	2026-05-29 17:32:12.395	results_published	\N	2026-06-01 16:32:17.312004	2026-06-01 16:32:17.312004
2	Science Mid-Term Exam	அறிவியல் இடைக்கால தேர்வு	Chapters 1-5	2	1	100	40	90	2026-06-08 16:32:12.395	2026-06-08 18:02:12.395	published	\N	2026-06-01 16:32:17.312004	2026-06-01 16:32:17.312004
3	Tamil Language Test	தமிழ் மொழி தேர்வு	Grammar and comprehension	3	1	50	18	45	\N	\N	draft	\N	2026-06-01 16:32:17.312004	2026-06-01 16:32:17.312004
4	Physics Quarterly Exam	இயற்பியல் காலாண்டு தேர்வு	Motion and Forces	5	2	100	35	120	2026-05-29 16:32:12.395	2026-05-29 18:32:12.395	completed	\N	2026-06-01 16:32:17.312004	2026-06-01 16:32:17.312004
5	Chemistry Practice Test	வேதியியல் பயிற்சி தேர்வு	Periodic table and bonds	6	3	75	30	60	\N	\N	draft	\N	2026-06-01 16:32:17.312004	2026-06-01 16:32:17.312004
\.


--
-- Data for Name: grades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.grades (id, attempt_id, question_id, marks_awarded, feedback, graded_by, created_at) FROM stdin;
1	1	1	2	\N	\N	2026-06-01 16:34:08.104733
2	1	2	2	\N	\N	2026-06-01 16:34:08.104733
3	1	3	3	\N	\N	2026-06-01 16:34:08.104733
4	1	4	1	\N	\N	2026-06-01 16:34:08.104733
5	1	5	4	Good explanation	\N	2026-06-01 16:34:08.104733
6	1	6	2	\N	\N	2026-06-01 16:34:08.104733
7	1	7	2	Correct	\N	2026-06-01 16:34:08.104733
8	1	8	2	\N	\N	2026-06-01 16:34:08.104733
9	2	1	2	\N	\N	2026-06-01 16:34:08.104733
10	2	2	2	\N	\N	2026-06-01 16:34:08.104733
11	2	3	0	\N	\N	2026-06-01 16:34:08.104733
12	2	4	1	\N	\N	2026-06-01 16:34:08.104733
13	2	5	3	Partial credit	\N	2026-06-01 16:34:08.104733
14	2	6	0	\N	\N	2026-06-01 16:34:08.104733
15	2	7	2	Correct	\N	2026-06-01 16:34:08.104733
16	2	8	2	\N	\N	2026-06-01 16:34:08.104733
17	3	1	2	\N	\N	2026-06-01 16:34:08.104733
18	3	2	0	\N	\N	2026-06-01 16:34:08.104733
19	3	3	0	\N	\N	2026-06-01 16:34:08.104733
20	3	4	0	\N	\N	2026-06-01 16:34:08.104733
21	3	5	2	Needs improvement	\N	2026-06-01 16:34:08.104733
22	3	6	0	\N	\N	2026-06-01 16:34:08.104733
23	3	7	0	Wrong answer	\N	2026-06-01 16:34:08.104733
24	3	8	0	\N	\N	2026-06-01 16:34:08.104733
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, title, message, type, is_read, created_at) FROM stdin;
1	4	Exam Results Published	Mathematics Unit Test 1 results are now available. Check your rank!	result_published	f	2026-06-01 16:34:18.469433
2	5	Exam Results Published	Mathematics Unit Test 1 results are now available. Check your rank!	result_published	t	2026-06-01 16:34:18.469433
3	4	Upcoming Exam	Science Mid-Term Exam is scheduled. Please prepare!	exam_scheduled	f	2026-06-01 16:34:18.469433
4	\N	System Announcement	Tamil Language Test has been created and will be published soon.	announcement	f	2026-06-01 16:34:18.469433
5	\N	System Announcement	Welcome to the Exam Management System. Login with your credentials.	system	f	2026-06-01 16:34:18.469433
\.


--
-- Data for Name: questions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questions (id, text, text_tamil, type, difficulty, marks, subject_id, options, correct_answer, explanation, created_by, created_at, updated_at) FROM stdin;
1	What is the value of π (pi) to two decimal places?	π (பை) இன் மதிப்பு இரண்டு தசம இடங்களில் என்ன?	mcq	easy	2	1	[{"id": "a", "text": "3.14"}, {"id": "b", "text": "3.41"}, {"id": "c", "text": "2.14"}, {"id": "d", "text": "3.12"}]	a	Pi = 3.14159... ≈ 3.14	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
2	Solve: 2x + 5 = 15. Find x.	2x + 5 = 15 தீர்க்க. x ஐ கண்டுபிடி.	mcq	easy	2	1	[{"id": "a", "text": "5"}, {"id": "b", "text": "10"}, {"id": "c", "text": "4"}, {"id": "d", "text": "3"}]	a	2x = 10, x = 5	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
3	What is the area of a circle with radius 7 cm?	ஆரம் 7 செ.மீ. உள்ள வட்டத்தின் பரப்பளவு என்ன?	mcq	medium	3	1	[{"id": "a", "text": "154 sq cm"}, {"id": "b", "text": "44 sq cm"}, {"id": "c", "text": "49 sq cm"}, {"id": "d", "text": "22 sq cm"}]	a	Area = πr² = 3.14 × 7² = 154	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
4	Is -5 a natural number?	-5 ஒரு இயல் எண்ணா?	true_false	easy	1	1	\N	false	Natural numbers are positive integers starting from 1	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
5	Explain the Pythagorean theorem and give an example.	பைதாகரஸ் தேற்றத்தை விளக்கி உதாரணம் தருக.	essay	hard	5	1	\N	\N	a² + b² = c² where c is the hypotenuse	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
6	What is HCF of 12 and 18?	12 மற்றும் 18 இன் மீ.பொ.வ என்ன?	mcq	medium	2	1	[{"id": "a", "text": "6"}, {"id": "b", "text": "36"}, {"id": "c", "text": "3"}, {"id": "d", "text": "9"}]	a	HCF(12,18) = 6	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
7	Find the LCM of 4 and 6.	4 மற்றும் 6 இன் மீ.பொ.ம கண்டுபிடி.	short_answer	easy	2	1	\N	12	4 = 2², 6 = 2×3, LCM = 12	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
8	What is 15% of 200?	200 இன் 15% என்ன?	mcq	easy	2	1	[{"id": "a", "text": "30"}, {"id": "b", "text": "25"}, {"id": "c", "text": "15"}, {"id": "d", "text": "20"}]	a	15/100 × 200 = 30	\N	2026-06-01 16:32:22.399239	2026-06-01 16:32:22.399239
\.


--
-- Data for Name: results; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.results (id, exam_id, student_id, attempt_id, score, total_marks, percentage, grade, rank, is_passed, published_at, created_at, updated_at) FROM stdin;
1	1	4	1	82	100	82.00	A	1	t	2026-05-30 16:34:13.340938	2026-06-01 16:34:13.340938	2026-06-01 16:34:13.340938
2	1	5	2	68	100	68.00	C	2	t	2026-05-30 16:34:13.340938	2026-06-01 16:34:13.340938	2026-06-01 16:34:13.340938
3	1	6	3	56	100	56.00	D	3	t	2026-05-30 16:34:13.340938	2026-06-01 16:34:13.340938	2026-06-01 16:34:13.340938
4	4	7	\N	78	100	78.00	B	1	t	\N	2026-06-01 16:34:28.862945	2026-06-01 16:34:28.862945
5	4	8	\N	65	100	65.00	C	2	t	\N	2026-06-01 16:34:28.862945	2026-06-01 16:34:28.862945
\.


--
-- Data for Name: subjects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subjects (id, name, name_tamil, class_id, code, created_at, updated_at) FROM stdin;
1	Mathematics	கணிதம்	1	MATH10	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
2	Science	அறிவியல்	1	SCI10	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
3	Tamil	தமிழ்	1	TAM10	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
4	Mathematics	கணிதம்	2	MATH11	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
5	Physics	இயற்பியல்	2	PHY11	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
6	Chemistry	வேதியியல்	3	CHEM12	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
7	Biology	உயிரியல்	3	BIO12	2026-06-01 16:31:29.021078	2026-06-01 16:31:29.021078
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password_hash, name, name_tamil, email, phone, role, class_id, roll_number, is_active, created_at, updated_at) FROM stdin;
1	admin	b0c919362bafd64a828ec79ec010cfd392e7cd2a019fa9717ef2b59718b5573f	Administrator	நிர்வாகி	admin@school.edu	\N	admin	\N	\N	t	2026-06-01 16:31:33.912081	2026-06-01 16:31:33.912081
2	staff	f35437b748b01dffb87fe3434b53f5e3d933ab4408f2e37251be24aa03f78468	Rajesh Kumar	ராஜேஷ் குமார்	rajesh@school.edu	\N	staff	\N	\N	t	2026-06-01 16:31:33.912081	2026-06-01 16:31:33.912081
3	teacher2	f35437b748b01dffb87fe3434b53f5e3d933ab4408f2e37251be24aa03f78468	Priya Devi	பிரியா தேவி	priya@school.edu	\N	staff	\N	\N	t	2026-06-01 16:31:33.912081	2026-06-01 16:31:33.912081
4	student	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Arjun Murugan	அர்ஜுன் முருகன்	arjun@school.edu	\N	student	1	R001	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
5	student2	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Kavitha Rajan	கவிதா ராஜன்	kavitha@school.edu	\N	student	1	R002	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
6	student3	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Suresh Babu	சுரேஷ் பாபு	suresh@school.edu	\N	student	1	R003	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
7	student4	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Meena Krishnan	மீனா கிருஷ்ணன்	meena@school.edu	\N	student	2	R004	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
8	student5	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Vikram Selvan	விக்ரம் செல்வன்	vikram@school.edu	\N	student	2	R005	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
9	student6	240585d1dadbd7b11a73557fbcc1ac6b5919315c4c36ff6f5a8b8c6071c5ce41	Anitha Raj	அனிதா ராஜ்	anitha@school.edu	\N	student	3	R006	t	2026-06-01 16:31:39.888367	2026-06-01 16:31:39.888367
10	Reema	1a33fae1b41875488a563e1e9e278f2f234ae0b6c32bb20f2e2de47bcc17018e	MF.Reema	ரீமா	reema@gmail.com	+94771996234	staff	\N	\N	t	2026-06-02 04:30:26.309988	2026-06-02 04:30:26.309988
\.


--
-- Name: assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assignments_id_seq', 8, true);


--
-- Name: attempts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attempts_id_seq', 3, true);


--
-- Name: attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendance_id_seq', 1, false);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 6, true);


--
-- Name: classes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.classes_id_seq', 4, true);


--
-- Name: exam_questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.exam_questions_id_seq', 8, true);


--
-- Name: exams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.exams_id_seq', 5, true);


--
-- Name: grades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.grades_id_seq', 24, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 5, true);


--
-- Name: questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.questions_id_seq', 8, true);


--
-- Name: results_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.results_id_seq', 5, true);


--
-- Name: subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.subjects_id_seq', 7, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 10, true);


--
-- Name: assignments assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_pkey PRIMARY KEY (id);


--
-- Name: attempts attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attempts
    ADD CONSTRAINT attempts_pkey PRIMARY KEY (id);


--
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: classes classes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_pkey PRIMARY KEY (id);


--
-- Name: exam_questions exam_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exam_questions
    ADD CONSTRAINT exam_questions_pkey PRIMARY KEY (id);


--
-- Name: exams exams_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_pkey PRIMARY KEY (id);


--
-- Name: grades grades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: questions questions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_pkey PRIMARY KEY (id);


--
-- Name: results results_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.results
    ADD CONSTRAINT results_pkey PRIMARY KEY (id);


--
-- Name: subjects subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- PostgreSQL database dump complete
--

\unrestrict nAZLmDuPuQeSd1sHSMrhVfZnSbUhXS32FJ5bzj7QUJ2OsTOmFQ3c1N2Et9JWDZC

