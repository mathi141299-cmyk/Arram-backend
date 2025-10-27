-- TABLE Sql Queries --

-- Table: public.addresses

-- DROP TABLE IF EXISTS public.addresses;

CREATE TABLE IF NOT EXISTS public.addresses
(
    id integer NOT NULL DEFAULT nextval('addresses_id_seq'::regclass),
    address character varying(255) COLLATE pg_catalog."default",
    pin_code character varying(20) COLLATE pg_catalog."default",
    area_id integer,
    city_id integer,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT addresses_pkey PRIMARY KEY (id),
    CONSTRAINT addresses_area_id_fkey FOREIGN KEY (area_id)
        REFERENCES public.areas (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT addresses_city_id_fkey FOREIGN KEY (city_id)
        REFERENCES public.cities (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.addresses
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.areas

-- DROP TABLE IF EXISTS public.areas;

CREATE TABLE IF NOT EXISTS public.areas
(
    id integer NOT NULL DEFAULT nextval('areas_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT areas_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.areas
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.bills

-- DROP TABLE IF EXISTS public.bills;

CREATE TABLE IF NOT EXISTS public.bills
(
    id integer NOT NULL DEFAULT nextval('bills_id_seq'::regclass),
    quantity integer,
    price integer,
    amount integer,
    customer_id uuid,
    branch_id integer,
    user_id integer,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT bills_pkey PRIMARY KEY (id),
    CONSTRAINT bills_branch_id_fkey FOREIGN KEY (branch_id)
        REFERENCES public.branches (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT bills_user_id_fkey FOREIGN KEY (user_id)
        REFERENCES public.users (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.bills
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.branches

-- DROP TABLE IF EXISTS public.branches;

CREATE TABLE IF NOT EXISTS public.branches
(
    id integer NOT NULL DEFAULT nextval('branches_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT branches_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.branches
    OWNER to postgres;


------------------------------------------------------------------------------------

-- Table: public.cities

-- DROP TABLE IF EXISTS public.cities;

CREATE TABLE IF NOT EXISTS public.cities
(
    id integer NOT NULL DEFAULT nextval('cities_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT cities_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.cities
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.customers

-- DROP TABLE IF EXISTS public.customers;

CREATE TABLE IF NOT EXISTS public.customers
(
    id uuid NOT NULL,
    name character varying(255) COLLATE pg_catalog."default",
    mobile character varying(20) COLLATE pg_catalog."default",
    aadhaar_no character varying(20) COLLATE pg_catalog."default",
    dob date,
    age integer,
    gender character varying(20) COLLATE pg_catalog."default",
    address_id integer,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT customers_pkey PRIMARY KEY (id),
    CONSTRAINT customers_address_id_fkey FOREIGN KEY (address_id)
        REFERENCES public.addresses (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.customers
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.users

-- DROP TABLE IF EXISTS public.users;

CREATE TABLE IF NOT EXISTS public.users
(
    id integer NOT NULL DEFAULT nextval('users_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default",
    user_name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    mobile character varying(20) COLLATE pg_catalog."default" NOT NULL,
    branch_id integer,
    address_id integer,
    password character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_mobile_key UNIQUE (mobile),
    CONSTRAINT users_user_name_key UNIQUE (user_name),
    CONSTRAINT users_address_id_fkey FOREIGN KEY (address_id)
        REFERENCES public.addresses (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT users_branch_id_fkey FOREIGN KEY (branch_id)
        REFERENCES public.branches (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.users
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.camp_master

-- DROP TABLE IF EXISTS public.camp_master;

CREATE TABLE IF NOT EXISTS public.camp_master
(
    id integer NOT NULL DEFAULT nextval('camp_master_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default",
    date date,
    location character varying(255) COLLATE pg_catalog."default",
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    CONSTRAINT camp_master_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.camp_master
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.spiritual_tours

-- DROP TABLE IF EXISTS public.spiritual_tours;

CREATE TABLE IF NOT EXISTS public.spiritual_tours
(
    id integer NOT NULL DEFAULT nextval('spiritual_tours_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default",
    no_of_seats integer,
    date date,
    location character varying(255) COLLATE pg_catalog."default",
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    CONSTRAINT spiritual_tours_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.spiritual_tours
    OWNER to postgres;

------------------------------------------------------------------------------------

-- Table: public.tour_pilgrims

-- DROP TABLE IF EXISTS public.tour_pilgrims;

CREATE TABLE IF NOT EXISTS public.tour_pilgrims
(
    id integer NOT NULL DEFAULT nextval('tour_pilgrims_id_seq'::regclass),
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    customer_id uuid,
    spiritual_tour_id integer,
    CONSTRAINT tour_pilgrims_pkey PRIMARY KEY (id),
    CONSTRAINT tour_pilgrims_customer_id_fkey FOREIGN KEY (customer_id)
        REFERENCES public.customers (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.tour_pilgrims
    OWNER to postgres;

------------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.reason_master
(
    id integer NOT NULL DEFAULT nextval('reason_master_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT reason_master_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.reason_master
    OWNER to postgres;

    ------------------------------------------------------------------------

    CREATE TABLE IF NOT EXISTS public.consultant_master
(
    id integer NOT NULL DEFAULT nextval('consultant_master_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT consultant_master_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.consultant_master
    OWNER to postgres;
    -----------------------------------------------------------


  ------------------- 13-05-2024-----------------------------


  -- Table: public.villages

-- DROP TABLE IF EXISTS public.villages;

CREATE TABLE IF NOT EXISTS public.villages
(
    id integer NOT NULL DEFAULT nextval('villages_id_seq'::regclass),
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    area_id integer,
    is_active integer DEFAULT 1,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    created_by integer,
    updated_by integer,
    CONSTRAINT villages_pkey PRIMARY KEY (id),
    CONSTRAINT villages_area_id_fkey FOREIGN KEY (area_id)
        REFERENCES public.areas (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.villages
    OWNER to postgres;


    -- SEQUENCE: public.villages_id_seq

-- DROP SEQUENCE IF EXISTS public.villages_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.villages_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1
    OWNED BY villages.id;

ALTER SEQUENCE public.villages_id_seq
    OWNER TO postgres;


-- Donation Table -------------------------------------------------------------

-- Table: public.donations

-- DROP TABLE IF EXISTS public.donations;

CREATE TABLE IF NOT EXISTS public.donations
(
    id integer NOT NULL DEFAULT nextval('donations_id_seq'::regclass),
    date date NOT NULL,
    source character varying(255) COLLATE pg_catalog."default" NOT NULL,
    mode_of_payment character varying(255) COLLATE pg_catalog."default" NOT NULL,
    amount integer NOT NULL,
    purpose character varying(255) COLLATE pg_catalog."default",
    remarks character varying(255) COLLATE pg_catalog."default",
    branch_id integer,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    created_by integer,
    updated_by integer,
    CONSTRAINT donations_pkey PRIMARY KEY (id),
    CONSTRAINT donations_branch_id_fkey FOREIGN KEY (branch_id)
        REFERENCES public.branches (id) MATCH SIMPLE
        ON UPDATE CASCADE
        ON DELETE SET NULL
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.donations
    OWNER to postgres;


-------------------------------------------------------------------------------