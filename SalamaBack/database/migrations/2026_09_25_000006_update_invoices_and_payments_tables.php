<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            if (!Schema::hasColumn('invoices', 'session_id')) {
                $table->unsignedBigInteger('session_id')->nullable()->after('patient_id');
                $table->foreign('session_id')->references('id')->on('care_sessions')->nullOnDelete();
            }
            if (!Schema::hasColumn('invoices', 'legacy')) {
                $table->boolean('legacy')->default(false)->after('status');
            }
            if (!Schema::hasColumn('invoices', 'subtotal')) {
                $table->decimal('subtotal', 12, 2)->default(0)->after('legacy');
            }
            if (!Schema::hasColumn('invoices', 'discount_amount')) {
                $table->decimal('discount_amount', 12, 2)->default(0)->after('subtotal');
            }
            if (!Schema::hasColumn('invoices', 'issued_at')) {
                $table->timestamp('issued_at')->nullable()->after('due_date');
            }
            if (!Schema::hasColumn('invoices', 'issued_by')) {
                $table->unsignedBigInteger('issued_by')->nullable()->after('issued_at');
                $table->foreign('issued_by')->references('id')->on('personnel')->nullOnDelete();
            }
        });

        Schema::table('payments', function (Blueprint $table) {
            if (!Schema::hasColumn('payments', 'created_by')) {
                $table->unsignedBigInteger('created_by')->nullable()->after('notes');
                $table->foreign('created_by')->references('id')->on('personnel')->nullOnDelete();
            }
            if (!Schema::hasColumn('payments', 'cancelled_by')) {
                $table->unsignedBigInteger('cancelled_by')->nullable()->after('created_by');
                $table->foreign('cancelled_by')->references('id')->on('personnel')->nullOnDelete();
            }
            if (!Schema::hasColumn('payments', 'cancelled_at')) {
                $table->timestamp('cancelled_at')->nullable()->after('cancelled_by');
            }
            if (!Schema::hasColumn('payments', 'cancellation_reason')) {
                $table->text('cancellation_reason')->nullable()->after('cancelled_at');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            if (Schema::hasColumn('payments', 'cancelled_by')) {
                $table->dropForeign(['cancelled_by']);
                $table->dropColumn('cancelled_by');
            }
            if (Schema::hasColumn('payments', 'created_by')) {
                $table->dropForeign(['created_by']);
                $table->dropColumn('created_by');
            }
            if (Schema::hasColumn('payments', 'cancelled_at')) {
                $table->dropColumn('cancelled_at');
            }
            if (Schema::hasColumn('payments', 'cancellation_reason')) {
                $table->dropColumn('cancellation_reason');
            }
        });

        Schema::table('invoices', function (Blueprint $table) {
            if (Schema::hasColumn('invoices', 'issued_by')) {
                $table->dropForeign(['issued_by']);
                $table->dropColumn('issued_by');
            }
            if (Schema::hasColumn('invoices', 'session_id')) {
                $table->dropForeign(['session_id']);
                $table->dropColumn('session_id');
            }
            $table->dropColumn(['issued_at', 'discount_amount', 'subtotal', 'legacy']);
        });
    }
};
