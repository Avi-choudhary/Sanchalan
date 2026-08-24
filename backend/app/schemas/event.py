# Pydantic input/output validation models

from pydantic import BaseModel

class EventBase(BaseModel):
    # TODO: Define basic event attributes
    pass

class EventCreate(EventBase):
    # TODO: Define attributes needed for creation
    pass
