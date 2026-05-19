"""Add Enum types for OrderStatus and PaymentStatus

Revision ID: f68462f17dae
Revises: 
Create Date: 2026-05-11 18:43:01.477977

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f68462f17dae'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
