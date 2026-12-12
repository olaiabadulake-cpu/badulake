"use client";

import { startTransition, useEffect, useRef } from "react";

// Tras enviar un formulario con errores, el foco pasa al primer campo con error
// (si no hay campo, al aviso general), para que quien usa teclado o lector de pantalla no se pierda.
export function useFocusFirstError(form: React.RefObject<HTMLFormElement | null>, state: unknown) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus();
  }, [form, state]);
}

// Enviar sin borrar lo escrito (Tarea 11.2, D-057). Con `<form action={…}>`, React vacía el formulario después de
// cada envío, también cuando hay un error: había que volver a escribirlo todo. Así se envía igual (con el botón
// que se pulsó) pero los campos se quedan como estaban; solo cambia el aviso del campo que falla.
// Sin JavaScript el formulario se sigue enviando de la forma normal.
export function keepValues(action: (data: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(e.currentTarget, submitter instanceof HTMLElement ? submitter : null);
    startTransition(() => action(data));
  };
}
