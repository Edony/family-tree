"use client";

import { useState, type FormEvent } from "react";
import { Button, Checkbox, DateInput, Modal, Select, TextArea, TextInput, useToast } from "@/components/ui";

export function LoadingButtonDemo() {
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  return (
    <Button
      loading={saving}
      onClick={() => {
        setSaving(true);
        setTimeout(() => {
          setSaving(false);
          toast({ tone: "success", message: "Saved to the family." });
        }, 2000);
      }}
    >
      {saving ? "Saving" : "Save (try me)"}
    </Button>
  );
}

export function FormDemo() {
  const [error, setError] = useState<string>();
  const toast = useToast();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title") ?? "").trim();
    if (!title) {
      setError("Give it a title, so the family can find it again.");
      return;
    }
    setError(undefined);
    toast({ tone: "success", message: `“${title}” was added.` });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-7">
      <TextInput
        name="title"
        label="Title"
        hint="What would you write on the back of the photo?"
        placeholder="The orange armchair"
        error={error}
      />
      <div className="grid gap-7 sm:grid-cols-2">
        <DateInput name="date" label="When it happened" max="2026-12-31" />
        <Select
          name="person"
          label="Who is in it"
          placeholder="Choose a person"
          options={["Thomas Bennett", "Eleanor Bennett", "Daniel Bennett"].map((person) => ({
            value: person,
            label: person,
          }))}
        />
      </div>
      <TextArea name="story" label="The story" optional rows={4} placeholder="Who was there? What happened next?" />
      <Checkbox
        name="share"
        label="Everyone in the family can see this"
        hint="You can change it later."
        defaultChecked
      />
      <div className="flex flex-wrap gap-4">
        <Button type="submit">Add this memory</Button>
        <Button type="reset" variant="outline" onClick={() => setError(undefined)}>
          Clear
        </Button>
      </div>
    </form>
  );
}

export function ModalDemo() {
  const [open, setOpen] = useState<"none" | "confirm" | "form">("none");
  const toast = useToast();
  const close = () => setOpen("none");

  return (
    <div className="flex flex-wrap gap-4">
      <Button onClick={() => setOpen("form")}>Open a modal</Button>
      <Button variant="outline" onClick={() => setOpen("confirm")}>
        Open a question
      </Button>

      <Modal
        open={open === "form"}
        onClose={close}
        title="Invite a relative"
        description="They get an email with a link to join the Bennetts."
        actions={
          <>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                close();
                toast({ tone: "success", message: "The invitation is on its way." });
              }}
            >
              Send invitation
            </Button>
          </>
        }
      >
        <div className="grid gap-6">
          <TextInput label="Their name" autoComplete="off" />
          <TextInput label="Their email" type="email" autoComplete="off" />
        </div>
      </Modal>

      <Modal
        open={open === "confirm"}
        onClose={close}
        title="Remove this memory?"
        description="“The orange armchair” will disappear for the whole family."
        actions={
          <>
            <Button variant="outline" onClick={close}>
              Keep it
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                close();
                toast({
                  tone: "info",
                  message: "The memory was removed.",
                  action: { label: "Undo", onClick: () => toast({ tone: "success", message: "It is back." }) },
                });
              }}
            >
              Remove it
            </Button>
          </>
        }
      />
    </div>
  );
}

export function ToastDemo() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-4">
      <Button
        variant="outline"
        onClick={() => toast({ tone: "success", message: "Your letter is sealed until 2031." })}
      >
        Good news
      </Button>
      <Button variant="outline" onClick={() => toast({ tone: "info", message: "Hannah added 12 photographs." })}>
        Something to know
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({ tone: "error", message: "The photo did not upload. Check your internet and try again." })
        }
      >
        A problem
      </Button>
    </div>
  );
}
