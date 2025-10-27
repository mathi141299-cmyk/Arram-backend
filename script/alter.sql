ALTER TABLE IF EXISTS public.appointments DROP COLUMN IF EXISTS reason_id;

ALTER TABLE IF EXISTS public.appointments DROP COLUMN IF EXISTS consultant_id;

ALTER TABLE IF EXISTS public.appointments
    ADD COLUMN reason_id integer;

ALTER TABLE IF EXISTS public.appointments
    ADD COLUMN consultant_id integer;

 ALTER TABLE IF EXISTS public.bills
    ADD COLUMN token_no integer;

 ALTER TABLE IF EXISTS public.appointments
    ADD COLUMN type character varying(255);

ALTER TABLE IF EXISTS public.appointments
    ADD COLUMN text character varying(255);
    
    ALTER TABLE IF EXISTS public.customers DROP COLUMN IF EXISTS gender;

ALTER TABLE IF EXISTS public.customers
    ADD COLUMN gender character varying;

ALTER TABLE IF EXISTS public.addresses
    ADD COLUMN village_id integer;
ALTER TABLE IF EXISTS public.addresses
    ADD CONSTRAINT addresses_village_id_fkey FOREIGN KEY (village_id)
    REFERENCES public.villages (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE NO ACTION
    NOT VALID;

CREATE SEQUENCE public.feedback_id_seq;

ALTER SEQUENCE public.feedback_id_seq
    OWNER TO postgres;

ALTER TABLE IF EXISTS public.customers
    ADD COLUMN is_call_avoid integer;

ALTER TABLE IF EXISTS public.customers
    ALTER COLUMN is_call_avoid SET DEFAULT 0;

ALTER SEQUENCE IF EXISTS public.feedback_id_seq
    OWNED BY feedback.id;

    ALTER TABLE IF EXISTS public.addresses
    ADD CONSTRAINT addresses_taluk_id_fkey FOREIGN KEY (taluk_id)
    REFERENCES public.taluks (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE NO ACTION
    NOT VALID;

    ALTER SEQUENCE IF EXISTS public.feedback_id_seq
    OWNED BY feedback.id;
ALTER SEQUENCE IF EXISTS public.feedback_id_seq
    CYCLE;



    ALTER TABLE IF EXISTS public.neet_students
    ALTER COLUMN registration_number DROP NOT NULL;

ALTER TABLE IF EXISTS public.neet_students
    ALTER COLUMN sslc_mark DROP NOT NULL;

ALTER TABLE IF EXISTS public.neet_students
    ALTER COLUMN neet_application_number DROP NOT NULL;

ALTER TABLE IF EXISTS public.neet_students
    ALTER COLUMN reference DROP NOT NULL;