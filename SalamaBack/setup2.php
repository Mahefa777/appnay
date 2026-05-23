<?php

$files = [
    'app/Models/Patient.php' => "
    public function payments()
    {
        return \$this->hasMany(Payment::class);
    }

    public function admissions()
    {
        return \$this->hasMany(Admission::class);
    }

    public function insurances()
    {
        return \$this->belongsToMany(Insurance::class, 'patient_insurances')
            ->withPivot('policy_number', 'valid_from', 'valid_until', 'is_primary')
            ->withTimestamps();
    }
",
    'app/Models/Doctor.php' => "
    public function department()
    {
        return \$this->belongsTo(Department::class);
    }
",
    'app/Models/Invoice.php' => "
    public function payments()
    {
        return \$this->hasMany(Payment::class);
    }
"
];

foreach ($files as $file => $content) {
    $path = __DIR__ . '/' . $file;
    if (file_exists($path)) {
        $c = file_get_contents($path);
        // Add before the last closing brace
        $c = preg_replace('/}(?!.*})/s', $content . "}\n", $c);
        file_put_contents($path, $c);
        echo "Updated \$file\n";
    }
}
